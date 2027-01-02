import assert from "assert";
import http from "http";
import { app } from "../app.js";
import {
  decryptMailToken,
  encryptMailToken,
  signOAuthState,
  verifyOAuthState,
} from "../utils/mail-crypto.js";
import { sanitizeEmailHtml, htmlToPlainText } from "../services/mail/email-sanitizer.service.js";
import { buildRawMimeMessage, parseAddressHeader, resolveFolderFromLabels } from "../services/mail/gmail-api.service.js";
import { renderPersonalizedText } from "../services/mail/email-campaign.service.js";

async function runTests() {
  console.log("Running Softverra Mail Center Test Suite...\n");

  // 1. Token Encryption & Decryption (AES-256-GCM)
  const sampleToken = "ya29.a0AfH6SMBx_sample_oauth_refresh_token_12345";
  const encrypted = encryptMailToken(sampleToken);
  assert.notStrictEqual(encrypted, sampleToken, "Encrypted token must differ from plaintext");
  assert.strictEqual(encrypted.split(":").length, 3, "AES-GCM format must be iv:tag:ciphertext");
  const decrypted = decryptMailToken(encrypted);
  assert.strictEqual(decrypted, sampleToken, "Decrypted token must match original");
  console.log("[PASS] 1. AES-256-GCM OAuth token encryption/decryption");

  // 2. HMAC-SHA256 OAuth State Signing & Tamper Detection
  const state = signOAuthState({
    adminUserId: "65f1a2b3c4d5e6f7a8b9c0d1",
    nonce: "abc123",
    exp: Date.now() + 60_000,
  });
  const verified = verifyOAuthState(state);
  assert(verified !== null && verified.adminUserId === "65f1a2b3c4d5e6f7a8b9c0d1", "Valid state must verify");
  const tampered = verifyOAuthState(state + "tamper");
  assert.strictEqual(tampered, null, "Tampered OAuth state must be rejected");
  const expiredState = signOAuthState({
    adminUserId: "65f1a2b3c4d5e6f7a8b9c0d1",
    nonce: "expired",
    exp: Date.now() - 1000,
  });
  assert.strictEqual(verifyOAuthState(expiredState), null, "Expired OAuth state must be rejected");
  console.log("[PASS] 2. OAuth HMAC-SHA256 state signing, expiry & tamper rejection");

  // 3. HTML Email Sanitization (XSS Prevention)
  const dirtyHtml = `<p>Hello <strong>Team</strong></p><script>alert('xss')</script><img src="x" onerror="alert(1)"/><a href="javascript:alert(2)">Click</a>`;
  const cleanHtml = sanitizeEmailHtml(dirtyHtml);
  assert(!cleanHtml.includes("<script"), "Script tags must be stripped");
  assert(!cleanHtml.includes("onerror"), "Event handlers must be stripped");
  assert(!cleanHtml.includes("javascript:"), "javascript: URLs must be stripped");
  assert(cleanHtml.includes("<strong>Team</strong>"), "Safe formatting must be preserved");
  assert.strictEqual(htmlToPlainText("<p>Hello<br/>World</p>"), "HelloWorld");
  console.log("[PASS] 3. Email HTML XSS sanitization & plain-text extraction");

  // 4. MIME Message Builder & Threading Headers
  const rawB64Url = buildRawMimeMessage("Softverra <softverra.tech@gmail.com>", {
    to: ["student@example.com"],
    cc: ["mentor@softverra.tech"],
    subject: "Re: Internship Application",
    bodyHtml: "<p>Welcome aboard!</p>",
    inReplyTo: "<orig-123@mail.gmail.com>",
    references: "<orig-123@mail.gmail.com>",
    attachments: [
      {
        filename: "offer.pdf",
        mimeType: "application/pdf",
        content: Buffer.from("PDF_DATA"),
      },
    ],
  });
  const decodedMime = Buffer.from(rawB64Url, "base64url").toString("utf8");
  assert(decodedMime.includes("To: student@example.com"), "To header must be present");
  assert(decodedMime.includes("Cc: mentor@softverra.tech"), "Cc header must be present");
  assert(decodedMime.includes("In-Reply-To: <orig-123@mail.gmail.com>"), "In-Reply-To must be preserved");
  assert(decodedMime.includes("References: <orig-123@mail.gmail.com>"), "References must be preserved");
  assert(decodedMime.includes('filename="offer.pdf"'), "Attachment must be included in MIME");
  console.log("[PASS] 4. RFC 2822 MIME builder with threading headers & attachments");

  // 5. Address Parser & Folder Resolution
  const parsedAddrs = parseAddressHeader('"John Doe" <John@Example.com>, jane@test.org');
  assert.strictEqual(parsedAddrs.length, 2);
  assert.strictEqual(parsedAddrs[0].email, "john@example.com");
  assert.strictEqual(parsedAddrs[0].name, "John Doe");
  assert.strictEqual(resolveFolderFromLabels(["INBOX", "UNREAD"]), "inbox");
  assert.strictEqual(resolveFolderFromLabels(["SENT"]), "sent");
  assert.strictEqual(resolveFolderFromLabels(["SPAM"]), "spam");
  assert.strictEqual(resolveFolderFromLabels(["TRASH"]), "trash");
  assert.strictEqual(resolveFolderFromLabels([]), "archive");
  console.log("[PASS] 5. Address header parsing & Gmail label-to-folder resolution");

  // 6. Campaign Personalization Placeholders
  const rendered = renderPersonalizedText("Hi {{name}} at {{company}} ({{email}})", {
    name: "Aarav",
    email: "aarav@college.edu",
    company: "NIT",
  });
  assert.strictEqual(rendered, "Hi Aarav at NIT (aarav@college.edu)");
  console.log("[PASS] 6. Bulk campaign placeholder personalization");

  // 7. API Security: Unauthenticated Mail Center endpoints must return 401
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const endpoints = [
      "/api/v1/mail/status",
      "/api/v1/mail/overview",
      "/api/v1/mail/messages",
      "/api/v1/mail/contacts",
      "/api/v1/mail/templates",
      "/api/v1/mail/campaigns",
    ];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.strictEqual(res.status, 401, `Expected 401 for unauthenticated ${ep}, got ${res.status}`);
    }
    const oauthInvalidRes = await fetch(
      `${baseUrl}/api/v1/mail/oauth/callback?code=fake&state=invalid`,
      { redirect: "manual" }
    );
    assert.strictEqual(oauthInvalidRes.status, 302, "Invalid OAuth callback should redirect safely with error");
    console.log("[PASS] 7. Express Mail Center API authentication & OAuth callback guards");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  console.log("\nAll 7 Mail Center test suites passed!");
}

runTests().catch((err) => {
  console.error("Mail Center test suite failed:", err);
  process.exit(1);
});
