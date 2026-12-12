export const emailTemplate = ({
  title,
  otp,
  expiresInMin = 10,
}: {
  title: string;
  otp: string;
  expiresInMin?: number;
}) => `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#fff;border-radius:12px;overflow:hidden;">
        <tr><td align="center" style="background:#4f46e5;padding:24px;">
          <h1 style="margin:0;color:#fff;font-size:26px;">Social App</h1>
        </td></tr>
        <tr><td style="padding:32px 28px;color:#333;">
          <h2 style="margin:0 0 12px;font-size:20px;">${title}</h2>
          <p style="font-size:15px;">Use the code below:</p>
          <div style="text-align:center;margin:24px 0;">
            <span style="display:inline-block;padding:16px 28px;border:2px dashed #4f46e5;border-radius:10px;font-size:32px;font-weight:bold;letter-spacing:10px;color:#4f46e5;font-family:monospace;">${otp}</span>
          </div>
          <p style="font-size:14px;color:#555;">This code expires in <strong>${expiresInMin} minutes</strong>. Do not share it with anyone.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
