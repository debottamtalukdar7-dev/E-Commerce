import { Router } from "express";

const router = Router();

router.get("/", (req, res,next) => {
    
    res.status(200).json({
        success: true,
        message: "E-Commerce API is running",
        timestamp: new Date().toISOString(),
    });

})

router.get("/test-error",(req,res,next)=>
{
    const error = new Error("Server not found!");
    error.statusCode = 500;
    next(error);
})

router.get("/test-error-auto",(req,res)=>
{
    const error = new Error("Invalid Transaction!");
    error.statusCode = undefined;

    throw error;
})

export default router;