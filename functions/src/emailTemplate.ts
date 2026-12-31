import { CONFIRMATION, CONFIRMATION_HEADLINE, CONFIRMATION_SAFETY, type ContactMessage } from './contact';

/** The branded emails the contact form sends. Tables and inline styles, because email apps need them. */

const SERIF = "'Iowan Old Style',Palatino,'Palatino Linotype',Georgia,serif";
const SANS = "'Avenir Next',Avenir,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Drawn with borders so it shows even when an email app blocks images.
const BOW_TIE = `
  <table cellpadding="0" cellspacing="0" role="presentation" align="center" style="margin:0 auto 16px;">
    <tr>
      <td style="width:0;height:0;border-top:15px solid transparent;border-bottom:15px solid transparent;border-left:26px solid #fbf4e4;font-size:0;line-height:0;">&nbsp;</td>
      <td style="padding:0;"><div style="width:14px;height:14px;border-radius:4px;background:#e3b04b;font-size:0;line-height:0;">&nbsp;</div></td>
      <td style="width:0;height:0;border-top:15px solid transparent;border-bottom:15px solid transparent;border-right:26px solid #fbf4e4;font-size:0;line-height:0;">&nbsp;</td>
    </tr>
  </table>`;

const row = (label: string, value: string): string => `
  <tr>
    <td style="padding:12px 16px 12px 0;border-top:1px solid #e8dec6;color:#55615a;font-size:15px;white-space:nowrap;vertical-align:top;">${label}</td>
    <td style="padding:12px 0;border-top:1px solid #e8dec6;color:#26302b;font-size:16px;font-weight:600;">${value}</td>
  </tr>`;

const SITE_LINK = '<a href="https://myparentsbutler.com" style="color:#1f4a3d;">myparentsbutler.com</a>';

/** The header, card and footer every email shares. `body` and `footer` must already be safe HTML. */
function layout(subject: string, body: string, footer: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f3ead5;font-family:${SANS};">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3ead5;padding:32px 14px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:580px;background:#fffdf8;border-radius:20px;overflow:hidden;">
        <tr>
          <td style="padding:34px 30px 30px;background-color:#1f4a3d;background-image:linear-gradient(#2b6151,#1f4a3d);text-align:center;">
            ${BOW_TIE}
            <a href="https://myparentsbutler.com" style="color:#ffffff;font-family:${SERIF};font-size:26px;font-weight:700;text-decoration:none;">My Parents&rsquo; Butler</a>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 32px 36px;">
            ${body}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 30px;background:#efe5cf;color:#55615a;font-size:14px;line-height:1.5;text-align:center;">
            ${footer}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function renderContactHtml(m: ContactMessage, subject: string): string {
  const name = escapeHtml(m.name);
  const email = escapeHtml(m.email);
  const mailto = `mailto:${encodeURIComponent(m.email).replace('%40', '@')}?subject=${encodeURIComponent("Your message to My Parents' Butler")}`;

  const pills = m.interests
    .map(
      (interest) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 12px;border-radius:999px;background:#e3ece2;color:#1f4a3d;font-size:14px;font-weight:600;">${escapeHtml(interest)}</span>`
    )
    .join('');

  const details = [
    row('Email', `<a href="${mailto}" style="color:#1f4a3d;">${email}</a>`),
    m.phone && row('Phone', `<a href="tel:${encodeURIComponent(m.phone.replace(/[^\d+]/g, ''))}" style="color:#1f4a3d;">${escapeHtml(m.phone)}</a>`),
    m.helpFor && row('Needs a hand', escapeHtml(m.helpFor)),
    pills && row('Wants help with', pills),
  ]
    .filter(Boolean)
    .join('');

  const message = m.message
    ? `<div style="padding:20px 22px;border-left:4px solid #e3b04b;border-radius:0 12px 12px 0;background:#fbf4e4;color:#26302b;font-size:17px;line-height:1.6;">${escapeHtml(m.message).replace(/\r?\n/g, '<br>')}</div>`
    : `<p style="margin:0;color:#55615a;font-size:16px;font-style:italic;">They didn't leave a message.</p>`;

  return layout(
    subject,
    `<p style="margin:0 0 4px;color:#55615a;font-size:16px;">New message from</p>
            <h1 style="margin:0 0 22px;color:#15362c;font-family:${SERIF};font-size:30px;line-height:1.2;">${name}</h1>
            ${message}
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:26px 0 0;border-bottom:1px solid #e8dec6;">${details}</table>
            <p style="margin:22px 0 0;color:#26302b;font-size:16px;">You can reply to this email to contact them.</p>`,
    `Sent from the contact form at ${SITE_LINK}`
  );
}

/** What the visitor gets. It takes nothing they typed, so nobody can use the form to send their own words to a stranger. */
export function renderConfirmationHtml(subject: string): string {
  const paragraph = (html: string) => `<p style="margin:0 0 18px;color:#26302b;font-size:17px;line-height:1.6;">${html}</p>`;
  return layout(
    subject,
    `<h1 style="margin:0 0 18px;color:#15362c;font-family:${SERIF};font-size:30px;line-height:1.2;">${escapeHtml(CONFIRMATION_HEADLINE)}</h1>
            ${CONFIRMATION.map((line) => paragraph(escapeHtml(line))).join('')}
            <p style="margin:26px 0 0;padding:16px 0 0;border-top:1px solid #e8dec6;color:#55615a;font-size:15px;line-height:1.5;">${escapeHtml(CONFIRMATION_SAFETY)}</p>`,
    `You got this because someone used this address on the contact form at ${SITE_LINK}. If that wasn&rsquo;t you, you can ignore it.`
  );
}
