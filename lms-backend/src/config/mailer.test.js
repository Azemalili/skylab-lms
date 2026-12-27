const assert = require('node:assert/strict');
const { test } = require('node:test');
const nodemailer = require('nodemailer');

const sent = [];
nodemailer.createTransport = () => ({ sendMail: async (mail) => { sent.push(mail); } });
const mailer = require('./mailer');

test('emails are written in Albanian', async () => {
  await mailer.sendInvitation('a@skylab.test', 'Arta', 'abc');
  await mailer.sendInvoice('a@skylab.test', 'Arta', '', 'f.pdf');
  await mailer.sendPaymentReminder('a@skylab.test', 'Arta', 'Dren', 10);
  assert.equal(sent.length, 3);
  for (const mail of sent) {
    assert.doesNotMatch(`${mail.subject} ${mail.html}`.replace(/href="[^"]*"/g, ''), /\b(you|your|the|please|hello|welcome|password|payment|reminder|invoice|expires)\b/i);
    assert.match(mail.html, /Përshëndetje/);
  }
  assert.match(sent[0].html, /set-password\?token=abc/);
});
