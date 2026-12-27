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
            subject: 'Ftesë për LMS Education Center',
            html: `
                <h2>Mirë se vini në LMS!</h2>
                <p>Përshëndetje <strong>${toName}</strong>,</p>
                <p>Llogaria juaj u krijua. Shtypni butonin më poshtë për të krijuar fjalëkalimin:</p>
                <br>
                <a href="${link}" style="padding:12px 24px;background:#01696f;color:white;text-decoration:none;border-radius:6px;display:inline-block;">
                    Krijo fjalëkalimin
                </a>
                <br><br>
                <p>Kjo lidhje skadon pas 48 orësh.</p>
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
            subject: 'Fatura - LMS Education Center',
            html: `
                <h2>Fatura e pagesës</h2>
                <p>Përshëndetje <strong>${toName}</strong>,</p>
                <p>Faturën e pagesës e gjeni të bashkëngjitur.</p>
                <p>Faleminderit që jeni pjesë e qendrës sonë arsimore!</p>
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
            subject: 'Kujtesë për pagesën - LMS Education Center',
            html: `
                <h2>Kujtesë për pagesën</h2>
                <p>Përshëndetje <strong>${toName}</strong>,</p>
                <p>Ju kujtojmë se keni një pagesë të papaguar prej
                <strong>&euro;${parseFloat(amount).toFixed(2)}</strong>
                për <strong>${studentName}</strong>.</p>
                <p>Ju lutemi na kontaktoni për ta kryer pagesën.</p>
            `,
        });
        return true;
    } catch (e) {
        console.error('Mailer Error (sendPaymentReminder):', e.message);
        return false;
    }
};

module.exports = { sendInvitation, sendInvoice, sendPaymentReminder };
