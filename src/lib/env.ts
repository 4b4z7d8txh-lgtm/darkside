import "server-only";
import { z } from "zod";

/** An empty line in the .env file means "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const envSchema = z.object({
  /** Who runs this copy of the app. Shown on the privacy page. */
  OPERATOR_NAME: optional(z.string().trim().min(1)),
  OPERATOR_EMAIL: optional(z.email()),
  /** Only the 360° mirror needs a database. Without one, the rest of the app works as usual. */
  DATABASE_URL: optional(z.string().regex(/^(file:|postgres(ql)?:\/\/)/)),
});

let cache: z.infer<typeof envSchema> | null = null;

/** Settings from the environment, checked the first time something asks for them. */
export function getEnv() {
  if (!cache) {
    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
      const names = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
      throw new Error(`These settings in the environment are wrong: ${names}. See .env.example.`);
    }
    cache = parsed.data;
  }
  return cache;
}
