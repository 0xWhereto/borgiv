export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function isAuthConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.SESSION_SECRET);
}

export function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Відсутній DATABASE_URL.");
  }

  return databaseUrl;
}

export function getSessionSecret() {
  const sessionSecret = process.env.SESSION_SECRET;

  if (!sessionSecret) {
    throw new Error("Відсутній SESSION_SECRET.");
  }

  return sessionSecret;
}

export function getSensitiveDataEncryptionKey() {
  const rawKey = process.env.SENSITIVE_DATA_ENCRYPTION_KEY;

  if (!rawKey) {
    throw new Error(
      "Відсутній SENSITIVE_DATA_ENCRYPTION_KEY. Вкажіть 32-байтовий ключ у форматі base64.",
    );
  }

  const keyBuffer = Buffer.from(rawKey, "base64");

  if (keyBuffer.byteLength !== 32) {
    throw new Error(
      "Некоректний SENSITIVE_DATA_ENCRYPTION_KEY. Очікується 32-байтовий ключ у форматі base64.",
    );
  }

  return keyBuffer;
}
