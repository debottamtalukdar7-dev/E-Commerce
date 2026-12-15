export const errorHandler = (err,req,res,next) =>
{

    if(res.headersSent)
    {
        return next(err);
    }

    let statusCode = Number.isInteger(err.status) && (400 <= err.status) && (err.status <= 599) ? err.status : 500;
    statusCode = Number.isInteger(err.statusCode) && (400 <= err.statusCode) && (err.statusCode <= 599) ? err.statusCode : statusCode;
    const message = statusCode < 500 && (err.expose === true) ? err.message : "Internal server error";
    const details=err.details;
    const safedetails = statusCode < 500 && err.expose === true && Array.isArray(details) && details.every((element) =>   element != null && typeof element === "object" && typeof element.field === "string" && typeof element.message === "string" ) ? details.map((detail)=>({field:detail.field,message:detail.message})) : undefined;
    return res.status(statusCode).json({ success: false, message , statusCode, ...(safedetails !== undefined && {details:safedetails})});

};