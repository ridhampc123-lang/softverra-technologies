import crypto from "crypto";
import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import { MailboxConnection, IMailboxConnection } from "../../models/mailbox-connection.model.js";
import {
  decryptMailToken,
  encryptMailToken,
  signOAuthState,
  verifyOAuthState,
} from "../../utils/mail-crypto.js";
import { ApiError } from "../../utils/api-error.js";

export const PRIMARY_MAILBOX_EMAIL = (
  process.env.MAIL_PRIMARY_EMAIL || "softverra.tech@gmail.com"
)
  .trim()
  .toLowerCase();

export const GMAIL_REQUIRED_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/gmail.compose",
];

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim() &&
      getRedirectUri()
  );
}

export function getRedirectUri(): string {
  if (process.env.GOOGLE_OAUTH_REDIRECT_URI?.trim()) {
    return process.env.GOOGLE_OAUTH_REDIRECT_URI.trim();
  }
  const backendBase =
    process.env.BACKEND_PUBLIC_URL?.trim() ||
    (process.env.NODE_ENV === "production"
      ? "https://api.softverra.tech"
      : `http://localhost:${process.env.PORT || 5000}`);
  return `${backendBase.replace(/\/$/, "")}/api/v1/mail/oauth/callback`;
}

export function createOAuth2Client(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = getRedirectUri();

  if (!clientId || !clientSecret) {
    throw new ApiError(
      503,
      "Google OAuth 2.0 is not configured on the server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."
    );
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function generateGmailAuthUrl(adminUserId: string, returnUrl?: string): string {
  const oauth2Client = createOAuth2Client();
  const state = signOAuthState({
    adminUserId,
    nonce: crypto.randomBytes(16).toString("hex"),
    exp: Date.now() + 10 * 60 * 1000, // 10 minutes
    returnUrl,
  });

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GMAIL_REQUIRED_SCOPES,
    state,
    login_hint: PRIMARY_MAILBOX_EMAIL,
    include_granted_scopes: true,
  });
}

export async function handleGmailOAuthCallback(code: string, state: string): Promise<{
  email: string;
  adminUserId: string;
  returnUrl?: string;
}> {
  const parsedState = verifyOAuthState(state);
  if (!parsedState) {
    throw new ApiError(400, "Invalid or expired OAuth state parameter.");
  }

  const oauth2Client = createOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);

  if (!tokens.access_token) {
    throw new ApiError(400, "Google did not return an access token.");
  }

  oauth2Client.setCredentials(tokens);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });
  const profileResp = await gmail.users.getProfile({ userId: "me" });
  const connectedEmail = (profileResp.data.emailAddress || "").trim().toLowerCase();

  if (!connectedEmail) {
    throw new ApiError(400, "Unable to verify connected Gmail address.");
  }

  const existing = await MailboxConnection.findOne({ email: PRIMARY_MAILBOX_EMAIL });
  const encryptedAccessToken = encryptMailToken(tokens.access_token);
  const encryptedRefreshToken = tokens.refresh_token
    ? encryptMailToken(tokens.refresh_token)
    : existing?.encryptedRefreshToken || "";

  if (!encryptedRefreshToken) {
    throw new ApiError(
      400,
      "Google did not issue a refresh token. Please revoke app access in Google Account and reconnect with consent."
    );
  }

  const tokenExpiresAt = tokens.expiry_date
    ? new Date(tokens.expiry_date)
    : new Date(Date.now() + 3500 * 1000);

  const scopes = tokens.scope ? tokens.scope.split(" ") : GMAIL_REQUIRED_SCOPES;

  await MailboxConnection.findOneAndUpdate(
    { email: PRIMARY_MAILBOX_EMAIL },
    {
      $set: {
        email: connectedEmail,
        provider: "gmail",
        status: "connected",
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiresAt,
        scopes,
        connectedBy: parsedState.adminUserId,
        connectedAt: new Date(),
        disconnectedAt: null,
        lastError: "",
      },
    },
    { upsert: true, new: true }
  );

  return {
    email: connectedEmail,
    adminUserId: parsedState.adminUserId,
    returnUrl: parsedState.returnUrl,
  };
}

export async function getActiveMailboxConnection(): Promise<IMailboxConnection | null> {
  return MailboxConnection.findOne({
    $or: [{ email: PRIMARY_MAILBOX_EMAIL }, { status: "connected" }],
  });
}

/**
 * Returns an authenticated OAuth2Client with automatic token refresh and
 * encrypted persistence back to MongoDB.
 */
export async function getAuthenticatedGmailClient(): Promise<{
  oauth2Client: OAuth2Client;
  connection: IMailboxConnection;
}> {
  const connection = await getActiveMailboxConnection();
  if (!connection || connection.status === "disconnected") {
    throw new ApiError(
      400,
      "Gmail mailbox is not connected. Connect softverra.tech@gmail.com in Mail Center Settings."
    );
  }

  if (!connection.encryptedRefreshToken && !connection.encryptedAccessToken) {
    throw new ApiError(401, "Stored Gmail credentials are missing. Please reconnect the mailbox.");
  }

  const oauth2Client = createOAuth2Client();
  const accessToken = connection.encryptedAccessToken
    ? decryptMailToken(connection.encryptedAccessToken)
    : undefined;
  const refreshToken = connection.encryptedRefreshToken
    ? decryptMailToken(connection.encryptedRefreshToken)
    : undefined;

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: connection.tokenExpiresAt?.getTime(),
  });

  // Proactively refresh if expired or within 2 minutes of expiry
  const expiresAtMs = connection.tokenExpiresAt?.getTime() || 0;
  if (!accessToken || Date.now() > expiresAtMs - 120_000) {
    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      if (credentials.access_token) {
        connection.encryptedAccessToken = encryptMailToken(credentials.access_token);
        if (credentials.refresh_token) {
          connection.encryptedRefreshToken = encryptMailToken(credentials.refresh_token);
        }
        connection.tokenExpiresAt = credentials.expiry_date
          ? new Date(credentials.expiry_date)
          : new Date(Date.now() + 3500 * 1000);
        connection.status = "connected";
        connection.lastError = "";
        await connection.save();
        oauth2Client.setCredentials(credentials);
      }
    } catch (err: any) {
      connection.status = "expired";
      connection.lastError = "OAuth refresh token expired or revoked. Reauthorization required.";
      await connection.save();
      throw new ApiError(
        401,
        "Gmail OAuth token expired or was revoked. Please reconnect softverra.tech@gmail.com."
      );
    }
  }

  return { oauth2Client, connection };
}

export async function disconnectMailbox(): Promise<void> {
  const connection = await getActiveMailboxConnection();
  if (!connection) return;

  try {
    if (connection.encryptedAccessToken) {
      const token = decryptMailToken(connection.encryptedAccessToken);
      const oauth2Client = createOAuth2Client();
      await oauth2Client.revokeToken(token);
    }
  } catch {
    // Best-effort revocation; still clear local tokens
  }

  connection.status = "disconnected";
  connection.encryptedAccessToken = "";
  connection.encryptedRefreshToken = "";
  connection.tokenExpiresAt = undefined;
  connection.disconnectedAt = new Date();
  connection.lastError = "";
  await connection.save();
}
