import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

/**
 * Derives a 32-byte encryption key from MAIL_ENCRYPTION_KEY (or JWT_SECRET in dev).
 * Throws in production if MAIL_ENCRYPTION_KEY is missing or too short.
 */
function getEncryptionKey(): Buffer {
  const raw = process.env.MAIL_ENCRYPTION_KEY?.trim();
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "[SECURITY CRITICAL] MAIL_ENCRYPTION_KEY must be configured in production to encrypt Gmail OAuth tokens."
      );
    }
    const devFallback =
      process.env.JWT_SECRET?.trim() || "softverra_dev_mail_encryption_key_32_chars_min";
    return crypto.createHash("sha256").update(devFallback).digest();
  }

  if (raw.length < 32 && process.env.NODE_ENV === "production") {
    throw new Error("[SECURITY CRITICAL] MAIL_ENCRYPTION_KEY must be at least 32 characters long.");
  }

  return crypto.createHash("sha256").update(raw).digest();
}

/**
 * Encrypts a sensitive token string using AES-256-GCM.
 */
export function encryptMailToken(plaintext: string): string {
  if (!plaintext) return "";
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

/**
 * Decrypts an AES-256-GCM encrypted token string.
 */
export function decryptMailToken(ciphertext: string): string {
  if (!ciphertext) return "";
  const parts = ciphertext.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted token format");
  }
  const [ivB64, authTagB64, encryptedB64] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, "base64");
  const authTag = Buffer.from(authTagB64, "base64");
  const encrypted = Buffer.from(encryptedB64, "base64");
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

function getOAuthStateSecret(): string {
  return (
    process.env.MAIL_ENCRYPTION_KEY?.trim() ||
    process.env.JWT_SECRET?.trim() ||
    "softverra_dev_oauth_state_secret"
  );
}

export interface OAuthStatePayload {
  adminUserId: string;
  nonce: string;
  exp: number;
  returnUrl?: string;
}

/**
 * Signs an OAuth state payload with HMAC-SHA256 to prevent CSRF on OAuth callbacks.
 */
export function signOAuthState(payload: OAuthStatePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getOAuthStateSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

/**
 * Verifies and decodes an HMAC-SHA256 signed OAuth state token.
 */
export function verifyOAuthState(stateToken: string): OAuthStatePayload | null {
  if (!stateToken || !stateToken.includes(".")) return null;
  const [encoded, sig] = stateToken.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getOAuthStateSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as OAuthStatePayload;
    if (!parsed.adminUserId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
