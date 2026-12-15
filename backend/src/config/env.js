import dotenv from "dotenv"
import {envSchema} from "../validators/env.validator.js";
dotenv.config();

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment configuration:");

    console.error(
        result.error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message
        }))
    );

    process.exit(1);
}

const env = result.data;

export default env;
