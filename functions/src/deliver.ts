import { formatConfirmation, formatEmail, type ContactMessage } from './contact';
import { renderConfirmationHtml, renderContactHtml } from './emailTemplate';

export interface Email {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
  headers?: Record<string, string>;
}

const HELLO = 'hello@myparentsbutler.com';

/**
 * Emails us the message, then lets the visitor know we got it.
 * Only the first one matters to them: if the confirmation fails, we still have their message.
 */
export async function deliver(
  message: ContactMessage,
  options: { ourInbox: string; fromStaging: boolean; send: (email: Email) => Promise<void> }
): Promise<void> {
  const ours = formatEmail(message, options.fromStaging);
  await options.send({
    ...ours,
    to: options.ourInbox,
    replyTo: message.email,
    html: renderContactHtml(message, ours.subject),
  });

  const theirs = formatConfirmation(options.fromStaging);
  try {
    await options.send({
      ...theirs,
      to: message.email,
      replyTo: HELLO,
      html: renderConfirmationHtml(theirs.subject),
      // Stops out-of-office replies from answering it.
      headers: { 'Auto-Submitted': 'auto-replied' },
    });
  } catch (error) {
    // Leave the visitor's details out of the logs.
    console.error('Confirmation email failed:', error instanceof Error ? error.name : 'unknown');
  }
}
