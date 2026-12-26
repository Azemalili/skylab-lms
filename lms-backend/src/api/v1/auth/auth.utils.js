// src/api/v1/auth/auth.utils.js
const crypto = require('crypto');
const pool = require('../../../config/database');

const TOKEN_EXPIRY = 60 * 60 * 8; // 8 hours

// ========== Private Helpers ==========
const sha256 = (str) =>
    crypto.createHash('sha256').update(str).digest('hex');

// ========== Public Utilities ==========

/**
 * Generate random token (generic - used for invitations, etc.)
 */
const generateRandomToken = (bytes = 32) =>
    crypto.randomBytes(bytes).toString('hex');

/**
 * Extract Bearer token from request headers
 */
const getBearerToken = (req) => {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return null;
    return header.slice(7).trim();
};

/**
 * Generate auth token for user login
 * Stores hashed token in DB, returns raw token
 */
const generateToken = async (userId) => {
    const raw = crypto.randomBytes(32).toString('hex');
    const hashed = sha256(raw);

    await pool.query(
        `INSERT INTO auth_tokens (user_id, token, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))`,
        [userId, hashed, TOKEN_EXPIRY]
    );

    return raw;
};

/**
 * Generate invitation token (not stored in auth_tokens table)
 */
const generateInvitationToken = () => generateRandomToken();

/**
 * Validate auth token and get basic user info
 */
const validateToken = async (req) => {
    const token = getBearerToken(req);
    if (!token) return null;

    const [rows] = await pool.query(`
        SELECT u.id, u.name, u.email, u.is_active
        FROM auth_tokens tk
        JOIN users u ON u.id = tk.user_id
        WHERE tk.token = ?
          AND tk.expires_at > NOW()
          AND u.is_active = 1
          AND u.deleted_at IS NULL
    `, [sha256(token)]);

    return rows[0] || null;
};

/**
 * Get user with roles attached
 */
const getUser = async (req) => {
    const user = await validateToken(req);
    if (!user) return null;

    const [roles] = await pool.query(`
        SELECT r.name AS role, ur.location_id
        FROM user_roles ur
        JOIN roles r ON r.id = ur.role_id
        WHERE ur.user_id = ?
    `, [user.id]);

    user.roles = roles;
    return user;
};

/**
 * Check if user has required role(s)
 */
const hasRole = (user, roles) => {
    if (!user || !user.roles) return false;
    const userRoles = user.roles.map(r => r.role);
    const check = Array.isArray(roles) ? roles : [roles];
    return check.some(r => userRoles.includes(r));
};

/**
 * Revoke/delete auth token (logout)
 */
const revokeToken = async (req) => {
    const token = getBearerToken(req);
    if (!token) return;
    await pool.query(
        'DELETE FROM auth_tokens WHERE token = ?',
        [sha256(token)]
    );
};

module.exports = {
    // Generic utilities
    generateRandomToken,
    getBearerToken,
    
    // Auth-specific
    generateToken,
    generateInvitationToken,
    validateToken,
    getUser,
    hasRole,
    revokeToken,
};
