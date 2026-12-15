export const validate = (schema) =>
{
    return (req,res,next) =>
    {
        const result = schema.safeParse(req.body);

        if(result.success)
        {
            req.body = result.data;
            return next();
        }

        else
        {
            const error = new Error("Request validation failed!");
            error.statusCode = 400;
            error.expose = true;
            error.details = result.error.issues.map((issue)=>
            ({
                
                    field:issue.path.join("."),
                    message:issue.message
                
            }));

            return next(error);
        }
    }
}