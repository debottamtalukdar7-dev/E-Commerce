import { Router } from "express";
import { checkDatabaseConnection as realDatabaseCheck} from "../config/database.js";

export function createHealthRouter(checkDatabaseConnection=realDatabaseCheck)
{
    const router = Router();

   
    router.get("/ready", async (req, res, next) => {


        try {
            await checkDatabaseConnection();
            return res.status(200).json(
                {
                    success: true,
                    message: "PostgreSQL is reachable"
                }
            )
        }

        catch(error)
        {
            error.statusCode = 503;
            return next(error);
        }
    })

    router.get("/", (req, res) => {

        res.status(200).json({
            success: true,
            message: "E-Commerce API is running",
            timestamp: new Date().toISOString(),
        });

    })

    return router;
}

export default createHealthRouter();