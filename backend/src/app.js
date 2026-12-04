import express, { json } from "express"
import healthroutes from "./routes/health.routes.js"
import authroutes from "./routes/auth.routes.js"
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.use("/health", healthroutes);
app.use("/auth", authroutes)
// app.get("/test-only",(req,res,next)=>
// {
//     const error = new Error("Sensitive internal error!");
//     next(error);
// })
app.use(errorHandler);

export default app;