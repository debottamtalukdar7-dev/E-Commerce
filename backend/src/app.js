import express from "express"
import healthRoutes from "./routes/health.routes.js"
import authRoutes from "./routes/auth.routes.js"
import { errorHandler } from "./middleware/error.middleware.js";
import pinoHttp from "pino-http"
import logger from "./config/logger.js";


const app = express();

app.use(pinoHttp({logger}));

app.use((req,res,next)=>
{
    res.setHeader("X-Request-Id",req.id);
    next();
})
app.use(express.json());

app.use("/health", healthRoutes);
app.use("/auth", authRoutes);
app.use(errorHandler);

export default app;