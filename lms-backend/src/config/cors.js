const allowedOrigins = [
    process.env.CORS_ORIGIN,        // http://localhost:3000 locally
    // add production URL here later e.g. 'https://lms.yourdomain.com'
];

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (Postman, mobile apps, curl)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS blocked: ${origin}`));
        }
    },
    methods:          ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders:   ['Content-Type', 'Authorization'],
    credentials:      true,          // same as your PHP
    optionsSuccessStatus: 200,       // same as your http_response_code(200)
};

module.exports = corsOptions;
