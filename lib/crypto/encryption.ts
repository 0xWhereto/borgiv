import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

import { getSensitiveDataEncryptionKey } from "@/lib/env";

const ALGORITHM = "aes-256-gcm";

export function encryptSensitiveValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const iv = randomBytes(12);
  const key = getSensitiveDataEncryptionKey();
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(":");
}

export function decryptSensitiveValue(payload: string | null | undefined) {
  if (!payload) {
    return null;
  }

  const [ivRaw, authTagRaw, encryptedRaw] = payload.split(":");

  if (!ivRaw || !authTagRaw || !encryptedRaw) {
    throw new Error("Некоректний формат зашифрованих даних.");
  }

  const key = getSensitiveDataEncryptionKey();
  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivRaw, "base64"));
  decipher.setAuthTag(Buffer.from(authTagRaw, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedRaw, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
