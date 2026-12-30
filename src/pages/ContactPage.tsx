import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useI18n } from '../lib/i18n.tsx';

export function ContactPage() {
  const { t } = useI18n();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, subject, message }),
      });
      setSuccess(res.message);
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-sm font-medium text-[#0F766E]">{t('contact_kicker')}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] tracking-tight mt-1">
          {t('contact_title')}
        </h1>
        <p className="text-slate-600 mt-2 text-base">{t('contact_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          {success && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  {t('contact_full_name')}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('contact_name_ph')}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  {t('contact_email')}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                {t('contact_subject')}
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t('contact_subject_ph')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                {t('contact_message')}
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('contact_message_ph')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488] resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 rounded-md transition-colors"
            >
              {submitting ? t('contact_sending') : t('contact_send')}
            </button>
          </form>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t('contact_ops_center')}
            </h2>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#0B1F3A]">Civic Hall Annex</div>
                  <div>210 Municipal Plaza, Central District</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#0B1F3A]">{t('contact_hotline')}</div>
                  <div className="font-mono tabular-nums">1919 · +94 11 268 0400</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#0B1F3A]">{t('contact_email_support')}</div>
                  <div>civichelp@civictrack.gov</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0B1F3A] text-white rounded-lg p-6 space-y-2">
            <h3 className="font-display text-base font-bold">{t('contact_hours')}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t('contact_hours_1')}
              <br />
              {t('contact_hours_2')}
              <br />
              {t('contact_hours_3')}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
