import { google } from "googleapis";
import { getAuthenticatedGmailClient, getActiveMailboxConnection } from "./gmail-oauth.service.js";
import { parseGmailMessagePayload, upsertMessageMetadata } from "./gmail-api.service.js";
import { EmailSyncState } from "../../models/email-sync-state.model.js";
import { EmailMessageMetadata } from "../../models/email-message-metadata.model.js";
import { ensureMailDefaultsSeeded } from "./email-categorizer.service.js";

let syncTimer: NodeJS.Timeout | null = null;

/**
 * Synchronizes Gmail mailbox metadata (initial or incremental via History API).
 * Uses Gmail as the source of truth and avoids duplicating bodies/attachments.
 */
export async function syncGmailMailbox(options?: { maxResults?: number }): Promise<{
  syncedCount: number;
  mode: "initial" | "incremental";
  lastSyncedAt: Date;
}> {
  await ensureMailDefaultsSeeded();
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  let syncState = await EmailSyncState.findOne({ mailboxEmail: connection.email });
  if (!syncState) {
    syncState = await EmailSyncState.create({
      mailboxEmail: connection.email,
      status: "idle",
      isSyncing: false,
    });
  }

  if (syncState.isSyncing) {
    return {
      syncedCount: 0,
      mode: syncState.lastHistoryId ? "incremental" : "initial",
      lastSyncedAt: syncState.lastSyncedAt || new Date(),
    };
  }

  syncState.isSyncing = true;
  syncState.status = "syncing";
  syncState.lastError = "";
  await syncState.save();

  let syncedCount = 0;
  let mode: "initial" | "incremental" = "initial";

  try {
    const profile = await gmail.users.getProfile({ userId: "me" });
    const latestHistoryId = profile.data.historyId || "";

    const messageIdsToFetch = new Set<string>();

    if (syncState.lastHistoryId) {
      mode = "incremental";
      try {
        let pageToken: string | undefined;
        do {
          const histResp = await gmail.users.history.list({
            userId: "me",
            startHistoryId: syncState.lastHistoryId,
            historyTypes: ["messageAdded", "labelAdded", "labelRemoved"],
            pageToken,
          });
          for (const h of histResp.data.history || []) {
            for (const added of h.messagesAdded || []) {
              if (added.message?.id) messageIdsToFetch.add(added.message.id);
            }
            for (const la of h.labelsAdded || []) {
              if (la.message?.id) messageIdsToFetch.add(la.message.id);
            }
            for (const lr of h.labelsRemoved || []) {
              if (lr.message?.id) messageIdsToFetch.add(lr.message.id);
            }
          }
          pageToken = histResp.data.nextPageToken || undefined;
        } while (pageToken);
      } catch (histErr: any) {
        // 404 means historyId is too old/expired -> fall back to recent messages list
        if (histErr?.code === 404 || histErr?.response?.status === 404) {
          mode = "initial";
        } else {
          throw histErr;
        }
      }
    }

    if (mode === "initial") {
      const listResp = await gmail.users.messages.list({
        userId: "me",
        maxResults: options?.maxResults || 50,
        includeSpamTrash: true,
      });
      for (const m of listResp.data.messages || []) {
        if (m.id) messageIdsToFetch.add(m.id);
      }
    }

    // Fetch metadata + snippet for each changed/new message sequentially to respect quotas
    for (const msgId of messageIdsToFetch) {
      try {
        const msgResp = await gmail.users.messages.get({
          userId: "me",
          id: msgId,
          format: "full",
        });
        const parsed = parseGmailMessagePayload(msgResp.data);
        await upsertMessageMetadata(parsed, connection.email);
        syncedCount++;
      } catch (msgErr: any) {
        if (msgErr?.code === 404 || msgErr?.response?.status === 404) {
          // Message permanently deleted in Gmail
          await EmailMessageMetadata.deleteOne({ gmailMessageId: msgId });
        }
      }
    }

    syncState.lastHistoryId = latestHistoryId || syncState.lastHistoryId;
    syncState.lastSyncedAt = new Date();
    syncState.status = "idle";
    syncState.isSyncing = false;
    syncState.totalSynced += syncedCount;
    syncState.consecutiveFailures = 0;
    await syncState.save();

    return {
      syncedCount,
      mode,
      lastSyncedAt: syncState.lastSyncedAt,
    };
  } catch (err: any) {
    syncState.status = "error";
    syncState.isSyncing = false;
    syncState.consecutiveFailures += 1;
    syncState.lastError = err?.message || "Synchronization failed";
    await syncState.save();
    throw err;
  }
}

/**
 * Starts conservative periodic polling if a Gmail mailbox is connected.
 * Safe for single-instance Render/Docker Express deployments (no cron dependency).
 */
export function startMailSyncScheduler(): void {
  if (syncTimer) return;

  const POLL_CHECK_MS = 5 * 60 * 1000; // 5 minutes conservative interval
  syncTimer = setInterval(async () => {
    try {
      const conn = await getActiveMailboxConnection();
      if (!conn || conn.status !== "connected" || !conn.settings?.autoSyncEnabled) {
        return;
      }

      const syncState = await EmailSyncState.findOne({ mailboxEmail: conn.email });
      const intervalMs = (conn.settings.syncIntervalMinutes || 5) * 60 * 1000;
      if (
        syncState?.lastSyncedAt &&
        Date.now() - syncState.lastSyncedAt.getTime() < intervalMs
      ) {
        return;
      }

      await syncGmailMailbox({ maxResults: 30 });
    } catch (err: any) {
      console.warn(`[Mail Sync Scheduler] Background sync skipped/failed: ${err?.message || err}`);
    }
  }, POLL_CHECK_MS);

  if (syncTimer.unref) {
    syncTimer.unref();
  }
}
