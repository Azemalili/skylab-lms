const nodemailer = require('nodemailer');
require('dotenv').config();

// equivalent to createMailer() — created once, reused for all sends
const mailPort = Number.parseInt(process.env.MAIL_PORT, 10);
const transporter = nodemailer.createTransport({
    host:   process.env.MAIL_HOST,
    port:   mailPort,
    secure: mailPort === 465,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

const sendInvitation = async (toEmail, toName, token) => {
    const link = `${process.env.APP_URL}/set-password?token=${token}`;
    try {
        await transporter.sendMail({
            from:    `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM}>`,
            to:      `"${toName}" <${toEmail}>`,
            subject: 'You are invited to LMS Education Center',
            html: `
                <h2>Welcome to LMS!</h2>
                <p>Hello <strong>${toName}</strong>,</p>
                <p>Your account has been created. Click the button below to set your password:</p>
                <br>
                <a href="${link}" style="padding:12px 24px;background:#01696f;color:white;text-decoration:none;border-radius:6px;display:inline-block;">
                    Set My Password
                </a>
                <br><br>
                <p>This link expires in 48 hours.</p>
            `,
        });
        return true;
    } catch (e) {
        console.error('Mailer Error (sendInvitation):', e.message);
        return false;
    }
};

const sendInvoice = async (toEmail, toName, pdfContent, filename) => {
    try {
        await transporter.sendMail({
            from:    `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM}>`,
            to:      `"${toName}" <${toEmail}>`,
            subject: 'Invoice - LMS Education Center',
            html: `
                <h2>Payment Invoice</h2>
                <p>Hello <strong>${toName}</strong>,</p>
                <p>Please find your payment invoice attached.</p>
                <p>Thank you for being part of our Education Center!</p>
            `,
            attachments: [{
                filename:    filename,
                content:     pdfContent,       // base64 string — same as PHP addStringAttachment
                encoding:    'base64',
                contentType: 'application/pdf',
            }],
        });
        return true;
    } catch (e) {
        console.error('Mailer Error (sendInvoice):', e.message);
        return false;
    }
};

const sendPaymentReminder = async (toEmail, toName, studentName, amount) => {
    try {
        await transporter.sendMail({
            from:    `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM}>`,
            to:      `"${toName}" <${toEmail}>`,
            subject: 'Payment Reminder - LMS Education Center',
            html: `
                <h2>Payment Reminder</h2>
                <p>Hello <strong>${toName}</strong>,</p>
                <p>This is a reminder that there is an outstanding payment of
                <strong>&euro;${parseFloat(amount).toFixed(2)}</strong>
                for <strong>${studentName}</strong>.</p>
                <p>Please contact us to arrange payment.</p>
            `,
        });
        return true;
    } catch (e) {
        console.error('Mailer Error (sendPaymentReminder):', e.message);
        return false;
    }
};

module.exports = { sendInvitation, sendInvoice, sendPaymentReminder };
