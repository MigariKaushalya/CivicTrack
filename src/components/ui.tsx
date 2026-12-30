import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ClipboardList,
  Clock,
  Construction,
  Droplets,
  Home,
  Lightbulb,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Trash2,
  Waves,
  X,
} from 'lucide-react';
import { LOGO_IMAGE, type AppPage, type ReportStatus, type SafeUser } from '../types.ts';
import { useI18n, type Language } from '../lib/i18n.tsx';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useI18n();
  const options: { code: Language; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'si', label: 'සිංහල' },
    { code: 'ta', label: 'தமிழ்' },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-lg bg-[#071526]/55 border border-white/20 p-0.5 shadow-inner ${compact ? 'w-full justify-between' : 'shrink-0'}`}
      role="group"
      aria-label="Language switcher"
    >
      {options.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-pressed={active}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all whitespace-nowrap shrink-0 ${
              compact ? 'flex-1 py-1.5 text-center' : ''
            } ${
              active
                ? 'bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] text-[#071526] shadow-sm'
                : 'text-slate-100 hover:text-white hover:bg-white/10'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const { translateStatus } = useI18n();
  const styles: Record<ReportStatus, string> = {
    Submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold border rounded whitespace-nowrap shrink-0 ${styles[status] ?? 'bg-slate-100 text-slate-700 border-slate-200'}`}
    >
      {translateStatus(status)}
    </span>
  );
}

export function CategoryIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case 'construction':
      return <Construction className={className} aria-hidden="true" />;
    case 'lightbulb':
      return <Lightbulb className={className} aria-hidden="true" />;
    case 'trash-2':
      return <Trash2 className={className} aria-hidden="true" />;
    case 'waves':
      return <Waves className={className} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={className} aria-hidden="true" />;
    case 'clipboard-list':
      return <ClipboardList className={className} aria-hidden="true" />;
    default:
      return <AlertCircle className={className} aria-hidden="true" />;
  }
}

export function CivicImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#134E4A] text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShieldCheck className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
        <span className="text-sm font-medium">{fallbackTitle || 'Civic Infrastructure'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function SpinningLogo3D({
  sizeClass = 'w-10 h-10',
  surfaceClass = 'bg-white rounded-md',
  blendMultiply = false,
}: {
  sizeClass?: string;
  surfaceClass?: string;
  blendMultiply?: boolean;
}) {
  const imgClasses = `w-full h-full object-contain ${blendMultiply ? 'mix-blend-multiply' : ''}`;
  return (
    <span className={`civic-logo-3d-stage inline-block shrink-0 ${sizeClass}`} aria-hidden="true">
      <span className="civic-logo-3d-spinner block w-full h-full">
        <span className={`civic-logo-3d-face flex items-center justify-center overflow-hidden ${surfaceClass}`}>
          <CivicImage
            src={LOGO_IMAGE}
            alt="CivicTrack 3D emblem"
            fallbackTitle="CT"
            className={imgClasses}
          />
        </span>
        <span
          className={`civic-logo-3d-face civic-logo-3d-face-back flex items-center justify-center overflow-hidden ${surfaceClass}`}
        >
          <CivicImage
            src={LOGO_IMAGE}
            alt=""
            fallbackTitle="CT"
            className={imgClasses}
          />
        </span>
      </span>
    </span>
  );
}

export function getDashboardPage(user: SafeUser): AppPage {
  if (user.role === 'admin') return 'admin-dashboard';
  if (user.role === 'officer') return 'officer-dashboard';
  return 'user-dashboard';
}

export function getPageLabel(page: AppPage): string {
  switch (page) {
    case 'home':
      return 'Home';
    case 'track':
      return 'Track Report';
    case 'about':
      return 'About';
    case 'contact':
      return 'Contact';
    case 'report':
      return 'Report Issue';
    case 'login':
      return 'Sign In';
    case 'register':
      return 'Register';
    case 'user-dashboard':
      return 'Resident Dashboard';
    case 'officer-dashboard':
      return 'Officer Dashboard';
    case 'admin-dashboard':
      return 'Admin Dashboard';
    case 'xampp-guide':
      return 'XAMPP Setup Guide';
    default:
      return 'Home';
  }
}

export function PageBackBar({
  currentPage,
  previousPage,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onHome,
}: {
  currentPage: AppPage;
  previousPage: AppPage | null;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onHome: () => void;
}) {
  const { t, pageLabel } = useI18n();
  if (currentPage === 'home' && !canGoForward) return null;

  const backTargetLabel = previousPage ? pageLabel(previousPage) : pageLabel('home');
  const showHomeButton = currentPage !== 'home' && previousPage !== 'home';

  return (
    <div className="bg-white/95 backdrop-blur-sm border-b border-slate-200/90 shadow-[0_1px_3px_rgba(11,31,58,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={canGoBack ? onBack : onHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-gradient-to-b from-white to-slate-100 hover:from-[#F0FDFA] hover:to-[#CCFBF1] hover:text-[#0F766E] border border-slate-300/90 hover:border-[#0D9488]/60 rounded-md shadow-[0_2px_0_rgba(15,23,42,0.1)] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
            aria-label={`${t('back_label')} ${t('back_to')} ${backTargetLabel}`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('back_label')}</span>
            <span className="hidden sm:inline font-medium text-slate-500">
              {t('back_to')} {backTargetLabel}
            </span>
          </button>

          {canGoForward && (
            <button
              type="button"
              onClick={onForward}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 bg-gradient-to-b from-white to-slate-100 hover:from-slate-50 hover:to-slate-200 border border-slate-300/90 rounded-md shadow-[0_2px_0_rgba(15,23,42,0.08)] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
              aria-label={t('forward_label')}
              title={t('forward_label')}
            >
              <span className="hidden sm:inline">{t('forward_label')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          {showHomeButton && (
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
              aria-label={t('nav_home')}
              title={t('nav_home')}
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{t('nav_home')}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <span className="hidden sm:inline">CivicTrack</span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <span className="font-semibold text-[#0B1F3A] truncate">{pageLabel(currentPage)}</span>
        </div>
      </div>
    </div>
  );
}

export function TopNav({
  page,
  user,
  unreadReplies = 0,
  onNavigate,
}: {
  page: AppPage;
  user: SafeUser | null;
  unreadReplies?: number;
  onNavigate: (target: AppPage) => void;
}) {
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (target: AppPage) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  const dashboardLabel =
    user && unreadReplies > 0 ? `${t('nav_dashboard')} (${unreadReplies})` : t('nav_dashboard');

  const navItems: { key: string; label: string; target: AppPage; active: boolean }[] = [
    { key: 'home', label: t('nav_home'), target: 'home', active: page === 'home' },
    { key: 'track', label: t('nav_track'), target: 'track', active: page === 'track' },
    { key: 'about', label: t('nav_about'), target: 'about', active: page === 'about' },
    { key: 'contact', label: t('nav_contact'), target: 'contact', active: page === 'contact' },
    user
      ? {
          key: 'dashboard',
          label: dashboardLabel,
          target: getDashboardPage(user),
          active:
            page === 'user-dashboard' ||
            page === 'officer-dashboard' ||
            page === 'admin-dashboard',
        }
      : {
          key: 'login',
          label: t('nav_sign_in'),
          target: 'login',
          active: page === 'login' || page === 'register',
        },
  ];

  return (
    <header className="sticky top-0 z-40 civic-nav-3d">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[4.25rem] flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Rotating 3D emblem + single-line wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          <SpinningLogo3D
            sizeClass="w-10 h-10"
            surfaceClass="bg-white rounded-lg p-0.5 shadow-[0_3px_0_rgba(6,21,38,0.55),0_6px_12px_rgba(0,0,0,0.28)]"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_2px_rgba(6,21,38,0.65)]">
            CivicTrack
          </span>
        </button>

        {/* Zone 2: Clean single-line raised 3D nav links */}
        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => go(item.target)}
              className={`civic-nav-link-3d px-3 py-2 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 ${
                item.active
                  ? 'civic-nav-link-3d-active text-[#99F6E4]'
                  : 'text-slate-100 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Switcher (EN / සිංහල / தமிழ்) + primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <button
            type="button"
            onClick={() => go('report')}
            className="hidden md:inline-flex items-center justify-center px-3.5 py-2 text-xs lg:text-sm font-bold text-[#071526] bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#D97706] rounded-md shadow-[0_3px_0_#B45309,0_6px_14px_rgba(6,21,38,0.45)] active:translate-y-[2px] active:shadow-[0_1px_0_#B45309] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A]"
          >
            {t('nav_report_issue')}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-white hover:bg-white/15 border border-white/15"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/15 bg-[#09243E] px-4 py-3 space-y-2 shadow-inner">
          <div className="sm:hidden pb-2 border-b border-white/10">
            <LanguageSwitcher compact />
          </div>
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => go(item.target)}
                className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold ${
                  item.active
                    ? 'bg-[#0F766E]/60 text-[#99F6E4]'
                    : 'text-slate-100 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go('report')}
            className="mt-2 w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-bold text-[#071526] bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#D97706] rounded-md shadow-[0_3px_0_#B45309] transition-all"
          >
            {t('nav_report_issue')}
          </button>
        </div>
      )}
    </header>
  );
}

export function Footer({ onNavigate }: { onNavigate: (target: AppPage) => void }) {
  const { t } = useI18n();

  const siteUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://ais-pre-mwuofi4t6xom3vtc5vualj-1007309473486.asia-northeast1.run.app';
  const shareMessage = t('footer_share_text');
  const encodedUrl = encodeURIComponent(siteUrl);
  const encodedBoth = encodeURIComponent(`${shareMessage} ${siteUrl}`);

  const socialApps = [
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bgClass: 'bg-[#1877F2]/20 text-[#60A5FA] hover:bg-[#1877F2] hover:text-white border-[#1877F2]/40',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.3-.14-2.47-.14-2.45 0-4.12 1.49-4.12 4.24v2.36H7.43v3.2h2.77V22h3.3z" />
        </svg>
      ),
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent('CivicTrack Sri Lanka')}&body=${encodedBoth}`,
      bgClass: 'bg-amber-400/15 text-amber-300 hover:bg-[#F59E0B] hover:text-[#071526] border-amber-400/35',
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-gradient-to-br from-[#061526] via-[#0B2340] to-[#0D3B46] text-slate-200 overflow-hidden">
      {/* Accent tri-color top border matching the hero & brand buttons */}
      <div
        className="h-1.5 w-full bg-gradient-to-r from-[#F59E0B] via-[#0284C7] to-[#14B8A6]"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Column 1: Brand Identity & Quick Actions */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
            >
              <SpinningLogo3D
                sizeClass="w-12 h-12"
                surfaceClass="bg-white rounded-xl p-0.5 shadow-[0_4px_0_rgba(6,21,38,0.55),0_8px_16px_rgba(0,0,0,0.3)]"
              />
              <span className="font-display text-2xl font-extrabold text-white tracking-tight">
                CivicTrack
              </span>
            </button>
            <p className="text-sm text-slate-300 max-w-sm leading-relaxed">{t('footer_desc')}</p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#071526] bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#D97706] rounded-md shadow-[0_3px_0_#B45309] active:translate-y-[1px] transition-all whitespace-nowrap shrink-0"
              >
                {t('nav_report_issue')}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0369A1] rounded-md shadow-[0_3px_0_#075985] active:translate-y-[1px] transition-all whitespace-nowrap shrink-0"
              >
                {t('nav_track')}
              </button>
            </div>

            {/* Social Apps Share & View Links */}
            <div className="pt-3 space-y-2.5">
              <div className="text-xs font-semibold text-teal-200 tracking-wide">
                {t('footer_share_heading')}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {socialApps.map((app) => (
                  <a
                    key={app.name}
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={app.name}
                    aria-label={`${app.name} — ${t('footer_share_heading')}`}
                    className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap ${app.bgClass}`}
                  >
                    {app.icon}
                    <span>{app.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Public Services */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-sm font-bold text-[#99F6E4] tracking-wide">
              {t('footer_public_services')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { key: 'home', label: t('nav_home'), target: 'home' as AppPage },
                { key: 'report', label: t('footer_report_btn'), target: 'report' as AppPage },
                { key: 'track', label: t('footer_track_btn'), target: 'track' as AppPage },
                { key: 'about', label: t('nav_about'), target: 'about' as AppPage },
                { key: 'contact', label: t('footer_contact_desk'), target: 'contact' as AppPage },
              ].map((link) => (
                <li key={link.key}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.target)}
                    className="group inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#14B8A6] opacity-70 group-hover:translate-x-0.5 group-hover:opacity-100 transition-all"
                      aria-hidden="true"
                    />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Portal & Documentation */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold text-[#7DD3FC] tracking-wide">
              {t('footer_portal_resources')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { key: 'login', label: t('footer_signin_roles'), target: 'login' as AppPage },
                { key: 'register', label: t('footer_create_account'), target: 'register' as AppPage },
                { key: 'xampp', label: t('footer_xampp_guide'), target: 'xampp-guide' as AppPage },
              ].map((link) => (
                <li key={link.key}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.target)}
                    className="group inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors text-left"
                  >
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#38BDF8] opacity-70 group-hover:translate-x-0.5 group-hover:opacity-100 transition-all shrink-0"
                      aria-hidden="true"
                    />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Frosted Municipal Desk Contact Card */}
          <div className="lg:col-span-3">
            <div className="bg-white/[0.06] border border-white/15 rounded-xl p-5 space-y-3 shadow-inner">
              <h3 className="font-display text-sm font-bold text-[#FDE68A]">
                {t('footer_ops_desk')}
              </h3>
              <div className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">1919 · +94 11 268 0400</div>
                    <div className="text-slate-400">{t('footer_24h')}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="break-all">civichelp@civictrack.gov</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Civic Hall Annex, 210 Municipal Plaza, Central District</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Mon–Fri: 08:00 – 17:30 · Sat: 09:00 – 13:00</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300/90">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
            <span>
              &copy; {new Date().getFullYear()} {t('footer_system_name')}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{t('footer_rights')}</span>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('back_to_top')}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
