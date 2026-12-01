'use client';

import { FormEvent, useState } from 'react';
import { site } from '../data/site';
import { InstagramHandles } from './InstagramHandles';

// The site is static (GitHub Pages), so a form-to-email service does the sending.
// FormSubmit needs no account: the first submission sends an activation email to the
// inbox below, and after one click every inquiry is delivered there.
const ENDPOINT = `https://formsubmit.co/ajax/${site.email}`;

const KINDS = [
  'Studio session',
  'Full production',
  'Songwriting',
  'Feature vocals',
  'Sync licensing',
  'Concert or event',
  'Wedding or bar mitzvah',
  'Something else',
];

type Status = 'idle' | 'sending' | 'sent' | 'activate' | 'error';

export function ContactForm({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const [status, setStatus] = useState<Status>('idle');
  const [replyTo, setReplyTo] = useState('');
  const Heading = headingLevel === 1 ? 'h1' : 'h2';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const get = (k: string) => String(form.get(k) || '').trim();
    if (get('_honey')) return; // bot filled the hidden field

    const kind = get('kind');
    const payload = {
      _subject: `New inquiry: ${kind}${get('project') ? ` (${get('project')})` : ''}`,
      _template: 'table',
      _replyto: get('email'),
      Name: get('name'),
      Email: get('email'),
      'Looking for': kind,
      Project: get('project') || 'Not given',
      Timing: get('when') || 'Not given',
      Message: get('message'),
    };

    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      // Before the inbox owner clicks FormSubmit's one-time "Activate Form" link, every send
      // comes back as success:false with an activation message. That isn't a broken form.
      if (/activat/i.test(String(data.message || ''))) {
        setStatus('activate');
        return;
      }
      if (!res.ok || String(data.success) === 'false') throw new Error(data.message || 'Send failed');
      setReplyTo(get('email'));
      setStatus('sent');
      formEl.reset();
    } catch {
      setStatus('error');
    }
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact-side">
        <Heading id="contact-title" className={headingLevel === 1 ? 'title-1' : 'display-2'}>
          Tell me what you’re making
        </Heading>
        <p className="lede">
          A song idea, a half-finished session, a feature, a show or a simcha. Say where it is now and where you
          want it to go, and I’ll reply with next steps and dates.
        </p>
        <dl className="contact-direct">
          <div>
            <dt>Booking</dt>
            <dd>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </dd>
          </div>
          <div>
            <dt>Instagram</dt>
            <dd>
              <InstagramHandles className="ig-plain" />
            </dd>
          </div>
          <div>
            <dt>TikTok</dt>
            <dd>
              <a href={site.tiktok} target="_blank" rel="noreferrer">
                @moshe_rosenfeld19
              </a>
            </dd>
          </div>
          <div>
            <dt>Studio</dt>
            <dd>TABC Studio 1600, New Jersey. Remote sessions welcome.</dd>
          </div>
        </dl>
      </div>

      {status === 'sent' ? (
        <div className="form form-done" role="status">
          <p className="form-done-title">Inquiry sent</p>
          <p>
            It’s in the booking inbox. Expect a reply at <strong>{replyTo}</strong>, usually within a couple of days.
          </p>
          <button type="button" className="btn btn-line-dark" onClick={() => setStatus('idle')}>
            Send another
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={submit} aria-busy={status === 'sending'}>
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="honey" aria-hidden="true" />
          <label className="field">
            <span>Your name</span>
            <input required name="name" autoComplete="name" />
          </label>
          <label className="field">
            <span>Email</span>
            <input required type="email" name="email" autoComplete="email" />
          </label>
          <fieldset className="field field-wide kinds">
            <legend>What do you need?</legend>
            <div className="kind-grid">
              {KINDS.map((k, i) => (
                <label key={k} className="kind">
                  <input type="radio" name="kind" value={k} defaultChecked={i === 0} required />
                  <span>{k}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span>Project name</span>
            <input name="project" placeholder="Working title, artist or event" />
          </label>
          <label className="field">
            <span>Timing</span>
            <input name="when" placeholder="Release date, event date or “flexible”" />
          </label>
          <label className="field field-wide">
            <span>Tell me about it</span>
            <textarea
              required
              name="message"
              rows={6}
              placeholder="Links to demos, references you love, budget, anything that helps"
            />
          </label>
          <div className="form-foot field-wide">
            <button type="submit" className="btn btn-red" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send inquiry'}
            </button>
            <p className="form-note" aria-live="polite">
              {status === 'activate' ? (
                <>
                  <strong>One-time setup needed.</strong> FormSubmit just emailed an “Activate Form” link to{' '}
                  {site.email} (check Spam and Promotions too). Click it, then send this again. Until then, email{' '}
                  <a href={`mailto:${site.email}`}>{site.email}</a> directly.
                </>
              ) : status === 'error' ? (
                <>
                  That didn’t send. Check your connection and try again, or email{' '}
                  <a href={`mailto:${site.email}`}>{site.email}</a> directly.
                </>
              ) : (
                <>Goes straight to the booking inbox.</>
              )}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
