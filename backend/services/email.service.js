const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || 'no-reply@example.com';

let transport = null;

function initTransport() {
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    });
  }
}

initTransport();

async function sendMail({ to, subject, html, text }) {
  // If transport not configured, fallback to console logging
  if (!transport) {
    console.log('--- Email (simulated) ---');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Text:', text);
    console.log('HTML:', html);
    console.log('-------------------------');
    return;
  }

  const info = await transport.sendMail({
    from: EMAIL_FROM,
    to,
    subject,
    text,
    html
  });

  console.log('Email sent:', info.messageId);
}

module.exports = { sendMail };