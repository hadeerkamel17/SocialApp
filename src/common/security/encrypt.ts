import crypto from "node:crypto";
import { ENCRYPTION_KEY } from "../../config/config.service";

const IV_LENGTH = 16;
const key = () => Buffer.from(ENCRYPTION_KEY); // 32 bytes for aes-256

export const encrypt = (plainText: string): string => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", key(), iv);
  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
};

export const decrypt = (text: string): string => {
  const [ivHex, encryptedText] = text.split(":");
  if (!ivHex || !encryptedText) return text; // not encrypted
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key(), iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
};
