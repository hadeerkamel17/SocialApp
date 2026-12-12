import bcrypt from "bcrypt";
import { SALT_ROUNDS } from "../../config/config.service";

export const hash = async (
  plainText: string,
  saltRounds: number = SALT_ROUNDS,
) => {
  return bcrypt.hash(plainText, saltRounds);
};

export const compare = async (plainText: string, cipherText: string) => {
  return bcrypt.compare(plainText, cipherText);
};
