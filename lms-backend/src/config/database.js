const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:     process.env.DB_HOST,
    port:     parseInt(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user:     process.env.DB_USER,
    password: process.env.DB_PASS,
    charset:  'utf8mb4',
    dateStrings: true,

    // Pool settings — tuned for your 200-600 user scale
    waitForConnections: true,
    connectionLimit:    10,
    maxIdle:            5,
    idleTimeout:        60000,
    queueLimit:         0,
    enableKeepAlive:    true,
});

module.exports = pool;