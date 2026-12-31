import * as fs from 'fs';
import * as path from 'path';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { Resend } from 'resend';
import { parseContact } from './contact';
import { deliver, type Email } from './deliver';

setGlobalOptions({ region: 'us-east1' });

const resendApiKey = defineSecret('RESEND_API_KEY');
/** Where form messages go. A secret so a personal address never lands in the repo. */
const contactTo = defineSecret('CONTACT_TO');

const IS_EMULATOR = process.env.FUNCTIONS_EMULATOR === 'true';
const FROM = "My Parents' Butler <website@myparentsbutler.com>";
const PRODUCTION_ORIGINS = ['https://myparentsbutler.com', 'https://www.myparentsbutler.com'];

/** Local runs save emails as files instead of sending them. */
async function saveLocally(email: Email) {
  const file = path.join(__dirname, '../../email-previews', `${Date.now()}-${email.subject.replace(/\W+/g, '-')}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.txt`, `To: ${email.to}\nSubject: ${email.subject}\nReply-To: ${email.replyTo}\n\n${email.text}\n`);
  fs.writeFileSync(`${file}.html`, email.html);
}

async function sendWithResend(email: Email) {
  // Resend reports failures in the response instead of throwing.
  const { error } = await new Resend(resendApiKey.value()).emails.send({ from: FROM, ...email });
  if (error) throw Object.assign(new Error('Resend refused the email'), { name: error.name });
}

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
    try {
      await deliver(parsed.message, {
        ourInbox: contactTo.value(),
        fromStaging: !PRODUCTION_ORIGINS.includes(origin),
        send: IS_EMULATOR ? saveLocally : sendWithResend,
      });
    } catch (error) {
      // Leave the visitor's details out of the logs.
      console.error('Contact email failed:', error instanceof Error ? error.name : 'unknown');
      throw new HttpsError('internal', 'The message could not be sent.');
    }
    return { ok: true };
  }
);
