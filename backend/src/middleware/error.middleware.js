export const errorHandler = (err,req,res,next) =>
{

    if(res.headersSent)
    {
        return next(err);
    }

    const statusCode = Number.isInteger(err.statusCode) && (400 <= err.statusCode) && (err.statusCode <= 599) ? err.statusCode : 500;
    const message = statusCode === 500 ? "Internal server error" : err.message;
    const details = err.details;

    return res.status(statusCode).json({ success: false, message , statusCode, ...(details && {details:details}) });

};