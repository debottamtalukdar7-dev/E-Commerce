import { z } from "zod"

export const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DB_NAME: z.string().nonempty(),
    DB_HOST: z.string().nonempty(),
    DB_PORT: z.coerce.number().int().min(1).max(65535),
    DB_USER: z.string().nonempty(),
    DB_PASSWORD: z.string().nonempty()
});

