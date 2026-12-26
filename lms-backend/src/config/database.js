const mysql = require('mysql2/promise');
require('dotenv').config();

const shared = process.env.FILESS_URL;
if (shared) {
    const url = new URL(shared);
    if (url.protocol !== 'mysql:' || !url.hostname.endsWith('.filess.io') || url.search) {
        throw new Error('Expected a Filess MySQL URI without query parameters');
    }
}
const pool = mysql.createPool({
    ...(shared ? {
        uri: shared,
        ssl: { rejectUnauthorized: true, verifyIdentity: true },
    } : {
        host:     process.env.DB_HOST,
        port:     parseInt(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user:     process.env.DB_USER,
        password: process.env.DB_PASS,
    }),
    charset:  'utf8mb4',
    dateStrings: true,

    // Filess Free shares five connections across the entire team.
    waitForConnections: true,
    connectionLimit:    shared ? 1 : 10,
    maxIdle:            shared ? 0 : 5,
    idleTimeout:        shared ? 10000 : 60000,
    queueLimit:         0,
    enableKeepAlive:    true,
});

module.exports = pool;
