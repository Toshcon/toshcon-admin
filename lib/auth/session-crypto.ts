import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export interface AdminSession { accessToken: string; expiresAt: number }

export function sealSession(session: AdminSession, secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", createHash("sha256").update(secret).digest(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64url");
}

export function openSession(value: string, secret: string): AdminSession | null {
  try {
    const data = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", createHash("sha256").update(secret).digest(), data.subarray(0, 12));
    decipher.setAuthTag(data.subarray(12, 28));
    const result = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8"));
    if (typeof result.accessToken !== "string" || !result.accessToken || typeof result.expiresAt !== "number" || result.expiresAt <= Date.now()) return null;
    return { accessToken: result.accessToken, expiresAt: result.expiresAt };
  } catch { return null; }
}
