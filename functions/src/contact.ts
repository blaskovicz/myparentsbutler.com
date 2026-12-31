/** Checks and formats contact form messages. No Firebase code here, so it is easy to test. */

export const HELP_FOR = ['Mom', 'Dad', 'Both parents', 'An in-law', 'Someone else'] as const;
export const INTERESTS = [
  'Mail and paperwork',
  'Bills',
  'Phone calls',
  'Appointments',
  'Oil, utilities and internet',
  'Grocery delivery',
  'Weekly mail pickup',
  'Other',
] as const;

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  helpFor: string;
  interests: string[];
  message: string;
}

export type ParseResult =
  | { kind: 'ok'; message: ContactMessage }
  | { kind: 'spam' }
  | { kind: 'invalid'; field: 'name' | 'email' | 'phone' | 'message'; reason: string };

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const oneLine = (value: unknown): string => text(value).replace(/\s+/g, ' ');

export function parseContact(input: unknown): ParseResult {
  const data = (input ?? {}) as Record<string, unknown>;

  // People never see this field. Only bots fill it in.
  if (text(data.website)) return { kind: 'spam' };

  const name = oneLine(data.name);
  const email = oneLine(data.email);
  const phone = oneLine(data.phone);
  const message = text(data.message);
  const helpFor = oneLine(data.helpFor);

  if (!name || name.length > 100) return { kind: 'invalid', field: 'name', reason: 'Please enter your name.' };
  if (email.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return { kind: 'invalid', field: 'email', reason: 'Please enter an email address we can reply to.' };
  }
  if (phone.length > 40) return { kind: 'invalid', field: 'phone', reason: 'Please check your phone number.' };
  if (message.length > 3000) return { kind: 'invalid', field: 'message', reason: 'Please shorten your message a little.' };

  const picked = Array.isArray(data.interests) ? data.interests : [];
  return {
    kind: 'ok',
    message: {
      name,
      email,
      phone,
      message,
      helpFor: (HELP_FOR as readonly string[]).includes(helpFor) ? helpFor : '',
      interests: INTERESTS.filter((interest) => picked.includes(interest)),
    },
  };
}

export function formatEmail(m: ContactMessage, fromStaging: boolean): { subject: string; text: string } {
  return {
    subject: `${fromStaging ? '[staging] ' : ''}New message from ${m.name}`,
    text: [
      `Name: ${m.name}`,
      `Email: ${m.email}`,
      `Phone: ${m.phone || 'not given'}`,
      `Help for: ${m.helpFor || 'not given'}`,
      `Interested in: ${m.interests.join(', ') || 'not given'}`,
      '',
      m.message || '(no message)',
      '',
      'You can reply to this email to contact them.',
    ].join('\n'),
  };
}

/** The confirmation the visitor gets, one paragraph per line. */
export const CONFIRMATION_HEADLINE = 'Consider it on our plate.';
export const CONFIRMATION = [
  'Thank you for reaching out to My Parents’ Butler. We received your request and we’re looking it over.',
  'We’ll write back to set up a time to talk. Until then, put your feet up. That’s one thing off your list.',
];
export const CONFIRMATION_SAFETY =
  'One small thing: please don’t email us passwords, account numbers, Social Security numbers or medical details.';

export function formatConfirmation(fromStaging: boolean): { subject: string; text: string } {
  return {
    subject: `${fromStaging ? '[staging] ' : ''}We got your message`,
    text: [
      CONFIRMATION_HEADLINE,
      ...CONFIRMATION,
      CONFIRMATION_SAFETY,
      'You got this because someone used this address on the contact form at myparentsbutler.com. If that wasn’t you, you can ignore it.',
    ].join('\n\n'),
  };
}
