import { describe, expect, it, vi } from 'vitest';
import { formatEmail, parseContact } from '../functions/src/contact';
import { deliver, type Email } from '../functions/src/deliver';
import { renderContactHtml } from '../functions/src/emailTemplate';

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

describe('renderContactHtml', () => {
  const render = (change: object) => {
    const result = parseContact({ ...good, ...change });
    if (result.kind !== 'ok') throw new Error('expected ok');
    return renderContactHtml(result.message, 'Subject');
  };

  it('shows what the person sent', () => {
    const html = render({ phone: '(203) 555-0100', message: 'Line one\nLine two' });
    for (const text of ['Test Person', 'test@example.com', '(203) 555-0100', 'Weekly mail pickup', 'Line one<br>Line two']) {
      expect(html).toContain(text);
    }
  });

  it('never lets a message add its own HTML', () => {
    const html = render({ name: '<b>x</b>', message: '<script>alert(1)</script><a href="http://bad.example">click</a>' });
    expect(html).not.toMatch(/<script|<b>x|href="http:\/\/bad/);
    expect(html).toContain('&lt;script&gt;');
  });

  it('leaves out rows with nothing in them', () => {
    expect(render({ helpFor: '', interests: [] })).not.toMatch(/Phone|Needs a hand|Wants help with/);
  });
});

describe('deliver', () => {
  const run = async (send: (email: Email) => Promise<void>, change: object = {}, fromStaging = false) => {
    const result = parseContact({ ...good, ...change });
    if (result.kind !== 'ok') throw new Error('expected ok');
    await deliver(result.message, { ourInbox: 'us@example.com', fromStaging, send });
  };

  it('emails us first, then confirms to the visitor', async () => {
    const sent: Email[] = [];
    await run(async (email) => void sent.push(email));
    expect(sent.map((email) => [email.to, email.replyTo, email.subject])).toEqual([
      ['us@example.com', 'test@example.com', 'New message from Test Person'],
      ['test@example.com', 'hello@myparentsbutler.com', 'We received your request'],
    ]);
  });

  it('never repeats what the visitor typed in the confirmation', async () => {
    const sent: Email[] = [];
    await run(async (email) => void sent.push(email), { name: 'Buy pills', message: 'at spam.example', phone: '555-0199' });
    expect(JSON.stringify(sent[1])).not.toMatch(/Buy pills|spam\.example|555-0199/);
  });

  it('marks staging confirmations', async () => {
    const sent: Email[] = [];
    await run(async (email) => void sent.push(email), {}, true);
    expect(sent[1]!.subject).toBe('[staging] We received your request');
  });

  it('still succeeds when only the confirmation fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const send = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('test@example.com bounced'));
    await expect(run(send)).resolves.toBeUndefined();
    expect(send).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toContain('test@example.com');
    log.mockRestore();
  });

  it('fails, and confirms nothing, when our copy does not send', async () => {
    const send = vi.fn().mockRejectedValue(new Error('down'));
    await expect(run(send)).rejects.toThrow('down');
    expect(send).toHaveBeenCalledTimes(1);
  });
});
