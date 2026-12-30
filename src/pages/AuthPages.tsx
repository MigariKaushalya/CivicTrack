import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase.ts';
import { apiRequest, setSessionToken } from '../lib/api.ts';
import { useI18n } from '../lib/i18n.tsx';
import type { AppPage, SafeUser } from '../types.ts';

export function AuthPage({
  mode,
  onNavigate,
  onAuthenticated,
}: {
  mode: 'login' | 'register';
  onNavigate: (page: AppPage) => void;
  onAuthenticated: (user: SafeUser) => void;
}) {
  const { t } = useI18n();
  const [hasAdmin, setHasAdmin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiRequest<{ hasAdmin: boolean }>('/api/auth/setup-status')
      .then((res) => setHasAdmin(res.hasAdmin))
      .catch(() => {});
  }, []);

  async function handleGoogleLogin() {
    setError('');
    setBusy(true);
    try {
      setSessionToken(null);
      await signInWithGoogle();
      const me = await apiRequest<{ user: SafeUser }>('/api/auth/me', { requireAuth: true });
      onAuthenticated(me.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in was canceled or failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        setSessionToken(res.token);
        onAuthenticated(res.user);
      } else {
        if (password !== confirmPassword) {
          setError('Password confirmation does not match.');
          setBusy(false);
          return;
        }
        const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, phone, address, password, confirmPassword }),
        });
        setSessionToken(res.token);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-sm font-medium text-[#0F766E]">{t('auth_portal_kicker')}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            {mode === 'login' ? t('auth_login_title') : t('auth_register_title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            {mode === 'login' ? t('auth_login_sub') : t('auth_register_sub')}
          </p>
        </div>

        {!hasAdmin && (
          <div className="mb-5 p-3.5 rounded-md bg-[#F0FDFA] border border-[#99F6E4] text-sm text-[#0F766E] flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('auth_initial_setup')}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors flex items-center justify-center gap-2.5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.21 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.03 14.04A7.19 7.19 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.02A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.02 5.18l4.01-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.83c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.18 15.3 0 12 0 7.21 0 3.05 2.8 1.02 6.82l4.01 3.14C6.01 7.02 8.76 4.83 12 4.83z"
            />
          </svg>
          {t('auth_google')}
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="flex-1 h-px bg-slate-200" />
          <span>{t('auth_or_email')}</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-fullname" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t('contact_full_name')}
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nimal Perera"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auth-phone" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                    {t('auth_phone')}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-email" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                    {t('contact_email')}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-address" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t('auth_address')}
                </label>
                <input
                  id="auth-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address and district"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t('contact_email')}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          )}

          <div className={mode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
            <div>
              <label htmlFor="auth-password" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t('auth_password')}
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t('auth_confirm_password')}
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 rounded-md transition-colors"
          >
            {busy
              ? t('auth_please_wait')
              : mode === 'login'
                ? t('nav_sign_in')
                : t('auth_create_account')}
          </button>
        </form>

        <p className="mt-5 text-sm text-center text-slate-600">
          {mode === 'login' ? (
            <>
              {t('auth_new_user')}{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="font-semibold text-[#0F766E] hover:underline"
              >
                {t('auth_register_link')}
              </button>
            </>
          ) : (
            <>
              {t('auth_have_account')}{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-semibold text-[#0F766E] hover:underline"
              >
                {t('nav_sign_in')}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
