import { registerUserSchema } from "../validators/user.validator.js";
import { Router } from "express";
import { validate } from "../middleware/validate.middleware.js";
import z from "zod";

const router = Router();

router.post("/register",validate(registerUserSchema),(req,res)=>
{
    const {name,email} = req.body;
    return res.status(201).json({name,email});
});

export default router;