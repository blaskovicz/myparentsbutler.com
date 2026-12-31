import * as fs from 'fs';
import * as path from 'path';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { Resend } from 'resend';
import { formatEmail, parseContact } from './contact';
import { renderContactHtml } from './emailTemplate';

setGlobalOptions({ region: 'us-east1' });

const resendApiKey = defineSecret('RESEND_API_KEY');
/** Where form messages go. A secret so a personal address never lands in the repo. */
const contactTo = defineSecret('CONTACT_TO');

const IS_EMULATOR = process.env.FUNCTIONS_EMULATOR === 'true';
const FROM = "My Parents' Butler <website@myparentsbutler.com>";
const PRODUCTION_ORIGINS = ['https://myparentsbutler.com', 'https://www.myparentsbutler.com'];

export const sendContactMessage = onCall(
  // The emulator has no App Check, so it is only enforced once deployed.
  // maxInstances caps the cost if someone hammers the form.
  { secrets: [resendApiKey, contactTo], enforceAppCheck: !IS_EMULATOR, maxInstances: 2 },
  async (request) => {
    const parsed = parseContact(request.data);
    if (parsed.kind === 'invalid') throw new HttpsError('invalid-argument', parsed.reason);
    // Tell bots it worked so they don't try again.
    if (parsed.kind === 'spam') return { ok: true };

    const origin = request.rawRequest.headers.origin ?? '';
    const { subject, text } = formatEmail(parsed.message, !PRODUCTION_ORIGINS.includes(origin));

    const html = renderContactHtml(parsed.message, subject);

    if (IS_EMULATOR) {
      const dir = path.join(__dirname, '../../email-previews');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${Date.now()}.txt`), `Subject: ${subject}\nReply-To: ${parsed.message.email}\n\n${text}\n`);
      fs.writeFileSync(path.join(dir, `${Date.now()}.html`), html);
      return { ok: true };
    }

    // Resend reports failures in the response instead of throwing.
    const { error } = await new Resend(resendApiKey.value()).emails.send({
      from: FROM,
      to: contactTo.value(),
      replyTo: parsed.message.email,
      subject,
      text,
      html,
    });
    if (error) {
      // Leave the visitor's details out of the logs.
      console.error('Contact email failed:', error.name);
      throw new HttpsError('internal', 'The message could not be sent.');
    }
    return { ok: true };
  }
);
