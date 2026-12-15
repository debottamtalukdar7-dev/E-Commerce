import pino from "pino"

const logger = pino({
    level:"info",
    redact:{
        paths:[
            "req.headers.authorization",
            "req.headers.cookie",
            "req.headers.x-api-key"
        ]
    },
    censor:"[REDACTED]"
});

export default logger;