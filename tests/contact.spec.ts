import { describe, expect, it } from 'vitest';
import { formatEmail, parseContact } from '../functions/src/contact';

const good = {
  name: 'Test Person',
  email: 'test@example.com',
  phone: '',
  helpFor: 'Dad',
  interests: ['Bills', 'Weekly mail pickup'],
  message: 'Too much mail.',
  website: '',
};

describe('parseContact', () => {
  it('accepts a normal message', () => {
    expect(parseContact(good)).toMatchObject({ kind: 'ok', message: { name: 'Test Person', helpFor: 'Dad' } });
  });

  it('flags the hidden field as spam', () => {
    expect(parseContact({ ...good, website: 'http://spam.example' })).toEqual({ kind: 'spam' });
  });

  it.each([
    ['missing name', { name: '  ' }],
    ['missing email', { email: '' }],
    ['malformed email', { email: 'not-an-email' }],
    ['two addresses', { email: 'a@example.com,b@example.com' }],
    ['very long message', { message: 'x'.repeat(3001) }],
  ])('rejects %s', (_label, change) => {
    expect(parseContact({ ...good, ...change })).toMatchObject({ kind: 'invalid', field: Object.keys(change)[0] });
  });

  it.each([undefined, null, 'text', 42, []])('rejects junk input %s', (input) => {
    expect(parseContact(input).kind).toBe('invalid');
  });

  it('drops choices that are not on the form', () => {
    const result = parseContact({ ...good, helpFor: 'Nobody', interests: ['Bills', 'Hacking'] });
    expect(result).toMatchObject({ message: { helpFor: '', interests: ['Bills'] } });
  });

  it('keeps line breaks out of the subject', () => {
    const result = parseContact({ ...good, name: 'A\r\nBcc: someone@example.com' });
    if (result.kind !== 'ok') throw new Error('expected ok');
    expect(formatEmail(result.message, false).subject).not.toMatch(/[\r\n]/);
  });
});

describe('formatEmail', () => {
  it('marks staging messages', () => {
    const result = parseContact(good);
    if (result.kind !== 'ok') throw new Error('expected ok');
    expect(formatEmail(result.message, true).subject).toBe('[staging] New message from Test Person');
    expect(formatEmail(result.message, false).subject).toBe('New message from Test Person');
  });
});
