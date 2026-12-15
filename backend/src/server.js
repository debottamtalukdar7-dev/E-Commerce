import app from "./app.js"
import env from "./config/env.js"
import logger from "./config/logger.js"
import pool,{ checkDatabaseConnection} from "./config/database.js";
import { createServer } from "node:http"

const server = createServer(app);
let shutdownPromise;

async function performShutdown()
{
    const myPromise = new Promise((resolve, reject) => {
        
        logger.info(`Graceful shutdown initiated.`)
        if (server.listening) {
            server.close((error) => {
                if (error) {
                    reject(error);
                } else {
                        resolve();
                    }
                });
            }

            else {
                resolve();
            }

    });

    try {
        await myPromise;
        logger.info("HTTP server closed.")
    }

    catch (error) {
        logger.error({ err: error }, "Failed to close HTTP server");
        process.exitCode = 1;
    }

    try
    {
        await pool.end();
        logger.info("Database connection pool closed.")
    }

    catch(error)
    {
        logger.error({ err: error }, "Failed to close database connection pool");
        process.exitCode = 1;
    }

}

function shutdown()
{
    if(shutdownPromise)
    {
        return shutdownPromise;
    }

    shutdownPromise = performShutdown();
    return shutdownPromise;
}

async function startup()
{
    if (shutdownPromise) {
        return shutdownPromise;
    }

    await checkDatabaseConnection();
    
    if (shutdownPromise) {
        return shutdownPromise;
    }

    server.once("error",async (err)=>{
        logger.error({err},"Http server error")

        await shutdown();
        process.exitCode = 1;

    });
    
    server.listen(env.PORT, () => {
        logger.info(`server running at http://localhost:${env.PORT}`);
    });

    
}

startup().catch(async (error) => { logger.error({ err: error }, "Application startup failed");await shutdown();process.exitCode = 1});


process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());
