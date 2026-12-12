import nodemailer from "nodemailer";
import { EMAIL_PASS, EMAIL_USER } from "../../config/config.service";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

const sendEmail = async ({ to, subject, html }: SendEmailOptions) => {
  const info = await transporter.sendMail({
    from: `"Social App" <${EMAIL_USER}>`,
    to,
    subject,
    html,
  });
  return info.accepted.length > 0;
};

export default sendEmail;
