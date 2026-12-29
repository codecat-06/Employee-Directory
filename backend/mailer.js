const nodemailer = require("nodemailer");

// Optional settings in backend/.env:
//   COMPANY_NAME  shown in the email heading and footer
//   APP_URL       where the email button points (your Next.js address)
const companyName = () => process.env.COMPANY_NAME || "our company";
const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");

const PINK = "#8e5466";

// Sends one email using the SMTP settings in backend/.env.
// Never throws: returns a short sentence the page can show to the user.
async function sendEmail({ to, subject, text, html }) {
  const env = process.env;
  if (!env.SMTP_HOST || !env.SMTP_FROM) return "Email was not sent because SMTP is not configured.";
  try {
    const port = Number(env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: env.SMTP_HOST, port, secure: port === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      connectionTimeout: 10000, socketTimeout: 20000,
    });
    await transport.sendMail({ from: env.SMTP_FROM, to, subject, text, html });
    return "A confirmation email was sent to " + to + ".";
  } catch (error) {
    console.error("Email to", to, "failed:", error.code, error.message);
    return "The confirmation email could not be sent.";
  }
}

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Coloured dots and dashes around the badge, like confetti.
function confetti(row) {
  const pieces = row === 1
    ? [["#e8cdd4", "~"], ["#ecdcc0", "•"], ["#ffffff", "‿"], ["#cfe0d8", "~"], ["#e8cdd4", "•"]]
    : [["#ecdcc0", "•"], ["#ffffff", "~"], ["#cfe0d8", "•"], ["#e8cdd4", "‿"], ["#ecdcc0", "~"]];
  return pieces.map(([color, mark]) =>
    `<span style="color:${color};font-size:22px;font-weight:bold;padding:0 14px;">${mark}</span>`).join("");
}

// Email layout: coloured top band with a round badge, serif heading, message, button, help text, divider and footer. Uses tables and inline styles because that is what email apps (Gmail, Outlook) display reliably.
function layout({ preheader, badge, heading, intro, detailsRows = [], button, help }) {
  const details = detailsRows.length ? `
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:22px auto 4px;border-collapse:collapse;font-size:14px;">
      ${detailsRows.map(([label, value]) => `
      <tr>
        <td style="padding:6px 16px 6px 0;color:#6b7280;text-align:left;">${escapeHtml(label)}</td>
        <td style="padding:6px 0;color:#111827;font-weight:600;text-align:left;">${escapeHtml(value)}</td>
      </tr>`).join("")}
    </table>` : "";
  const buttonHtml = button ? `
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:26px auto 8px;">
      <tr><td style="background:${PINK};border-radius:4px;">
        <a href="${escapeHtml(button.href)}" style="display:inline-block;padding:11px 46px;color:#ffffff;font-size:15px;text-decoration:none;font-family:Arial,Helvetica,sans-serif;">${escapeHtml(button.label)}</a>
      </td></tr>
    </table>` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:0;background:#f6eef0;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6eef0;">
<tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;font-family:Montserrat,Arial,Helvetica,sans-serif;color:#1f2937;">
    <tr><td align="center" style="background:${PINK};padding:34px 20px 40px;">
      <div style="line-height:1;">${confetti(1)}</div>
      <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:10px auto;">
        <tr><td align="center" valign="middle" width="122" height="122" style="width:122px;height:122px;background:#ffffff;border-radius:61px;color:${PINK};font-size:62px;font-weight:bold;line-height:122px;font-family:Arial,Helvetica,sans-serif;">${badge}</td></tr>
      </table>
      <div style="line-height:1;">${confetti(2)}</div>
    </td></tr>
    <tr><td align="center" style="padding:40px 32px 8px;">
      <h1 style="margin:0 0 14px;font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-weight:normal;font-size:36px;line-height:1.25;color:#111827;">${heading}</h1>
      <p style="margin:0;font-size:15px;line-height:1.6;">${intro}</p>
      ${details}
      ${buttonHtml}
    </td></tr>
    <tr><td align="center" style="padding:24px 60px 30px;font-size:14px;line-height:1.6;">${help}</td></tr>
    <tr><td style="padding:0 0;"><div style="border-top:1px solid #e5e7eb;"></div></td></tr>
    <tr><td align="center" style="padding:26px 32px 34px;font-size:13px;line-height:1.7;color:#4b5563;">
      You received this email because you are registered in the ${escapeHtml(companyName())} employee directory.<br>
      This is an automatic message, please do not reply to it.
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

function registrationEmail(employee) {
  const name = escapeHtml(employee.name);
  return {
    to: employee.email,
    subject: "Your employee registration is confirmed",
    text: [
      `Hello ${employee.name},`,
      "",
      `Thanks for registering with ${companyName()}! Your details are:`,
      "",
      `Employee ID: ${employee.id}`,
      `Department: ${employee.department}`,
      `Role: ${employee.role}`,
      `Email: ${employee.email}`,
      `Phone: ${employee.phone}`,
      "",
      "If any of these details are wrong, please contact HR.",
    ].join("\n"),
    html: layout({
      preheader: `Your employee ID is ${employee.id}.`,
      badge: "&#10003;",
      heading: `Thanks for registering<br>with ${escapeHtml(companyName())}!`,
      intro: `Hello ${name}, your employee registration is complete. Here are the details we saved for you.`,
      detailsRows: [
        ["Employee ID", employee.id], ["Department", employee.department], ["Role", employee.role],
        ["Email", employee.email], ["Phone", employee.phone],
      ],
      button: { label: "View employee records", href: appUrl() + "/employees" },
      help: "If any of these details are wrong, or you have any questions,<br>please contact your HR team.",
    }),
  };
}

function deletionEmail(employee) {
  const name = escapeHtml(employee.name);
  return {
    to: employee.email,
    subject: "Your employee profile is being permanently deleted",
    text: [
      `Hello ${employee.name},`,
      "",
      `This is to let you know that your employee profile (${employee.id}) is being permanently deleted.`,
      "Your details and profile photo will be removed and cannot be recovered.",
      "",
      "If you think this is a mistake, please contact HR.",
    ].join("\n"),
    html: layout({
      preheader: `Your employee profile ${employee.id} is being deleted.`,
      badge: "!",
      heading: "Your profile is being<br>permanently deleted",
      intro: `Hello ${name}, this is a heads-up that your employee profile is being permanently deleted. Your details and profile photo will be removed and cannot be recovered.`,
      detailsRows: [["Employee ID", employee.id], ["Email", employee.email]],
      help: "If you think this is a mistake, please contact your HR team<br>as soon as possible.",
    }),
  };
}

module.exports = { sendEmail, registrationEmail, deletionEmail };
