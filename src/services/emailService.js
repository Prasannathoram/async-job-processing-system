const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'mailhog',
  port: Number(process.env.MAIL_PORT) || 1025,
  secure: false, // IMPORTANT for MailHog
});

module.exports = async ({ to, subject, body }) => {
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || 'noreply@example.com',
    to,
    subject,
    text: body,
  });

  return { messageId: info.messageId };
};
