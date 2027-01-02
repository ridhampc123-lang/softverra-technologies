"use client";

import React from "react";
import { Mail, ShieldAlert, ExternalLink, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { MailStatusResponse } from "@/lib/api/mail-api";

interface MailSetupBannerProps {
  status: MailStatusResponse;
  onConnect: () => void;
  isConnecting: boolean;
}

export function MailSetupBanner({ status, onConnect, isConnecting }: MailSetupBannerProps) {
  const isConfigured = status.oauthConfigured;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 mb-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              {status.status === "expired"
                ? "Gmail OAuth Token Expired — Reauthorization Required"
                : "Gmail Mailbox Not Connected"}
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              Connect Official Mailbox ({status.primaryMailbox})
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Softverra Mail Center connects directly to Google Gmail API using OAuth 2.0.
              No Gmail password is ever requested or stored, and OAuth tokens are encrypted
              server-side with AES-256-GCM.
            </p>
          </div>
        </div>

        {!isConfigured ? (
          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <KeyRound className="w-4 h-4 text-slate-600" />
              Server OAuth 2.0 Credentials Required
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Configure the following environment variables on the Express backend before connecting:
            </p>
            <div className="bg-slate-900 text-slate-100 rounded-lg p-3.5 font-mono text-xs space-y-1 overflow-x-auto">
              <div>GOOGLE_CLIENT_ID=&lt;your_google_oauth_client_id&gt;</div>
              <div>GOOGLE_CLIENT_SECRET=&lt;your_google_oauth_client_secret&gt;</div>
              <div>GOOGLE_OAUTH_REDIRECT_URI={status.redirectUri}</div>
              <div>MAIL_ENCRYPTION_KEY=&lt;32+_char_random_secret&gt;</div>
            </div>
            <p className="text-xs text-slate-500">
              In Google Cloud Console, enable the <strong>Gmail API</strong>, configure the OAuth
              consent screen, and add the redirect URI above as an Authorized Redirect URI.
            </p>
          </div>
        ) : (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50/60 border border-blue-100 rounded-xl p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                OAuth 2.0 Client Configured
              </div>
              <p className="text-xs text-slate-600">
                Authorized scopes: gmail.readonly, gmail.send, gmail.modify, gmail.compose
              </p>
            </div>
            <button
              onClick={onConnect}
              disabled={isConnecting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-60 shrink-0"
            >
              {isConnecting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              Connect {status.primaryMailbox}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
