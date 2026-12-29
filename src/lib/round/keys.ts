import { createHash, randomBytes } from "node:crypto";
import { CODE_LETTERS, groupCode } from "./codes";

/** 256 random bits. See KEY_PATTERN. */
export const newKey = (): string => randomBytes(32).toString("base64url");

/** The database only holds hashes, so a copy of it opens no rounds. */
export const hashKey = (key: string): string => createHash("sha256").update(key).digest("hex");

/** 80 random bits in four groups, such as "7K2M-XQ94-D0TR-5HBV". */
export function newCode(): string {
  return groupCode([...randomBytes(16)].map((byte) => CODE_LETTERS[byte % 32]).join(""));
}
