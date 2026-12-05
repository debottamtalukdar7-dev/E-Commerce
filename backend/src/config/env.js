import dotenv from "dotenv"

dotenv.config();

const env = 
{
    PORT : process.env.PORT || 3000,
    DB_HOST : process.env.DB_HOST,
    DB_PORT : Number(process.env.DB_PORT),
    DB_NAME : process.env.DB_NAME,
    DB_PASSWORD : process.env.DB_PASSWORD,
    DB_USER : process.env.DB_USER
};

export default env;
