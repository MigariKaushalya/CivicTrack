import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ABOUT_IMAGE,
  CATEGORY_IMAGES,
  formatDate,
  HERO_IMAGE,
  HERO_SIDE_IMAGE,
  type AppPage,
  type CategoryItem,
  type PublicStats,
  type ReportSummary,
} from '../types.ts';
import { CategoryIcon, CivicImage, StatusBadge } from '../components/ui.tsx';
import { useI18n } from '../lib/i18n.tsx';

export function HomePage({
  stats,
  categories,
  latestReports,
  loading,
  onNavigate,
  onTrackReference,
}: {
  stats: PublicStats | null;
  categories: CategoryItem[];
  latestReports: ReportSummary[];
  loading: boolean;
  onNavigate: (page: AppPage) => void;
  onTrackReference: (ref: string) => void;
}) {
  const { t, translateCategoryName, translateCategoryDesc, translateDistrict } = useI18n();
  const [quickRef, setQuickRef] = useState('');

  const resolutionRate =
    stats && stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  const featuredCategories = categories.slice(0, 2);
  const secondaryCategories = categories.slice(2);
  const spotlightReport = latestReports[0] ?? null;
  const ledgerReports = latestReports.slice(1, 6);

  function handleQuickTrack(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = quickRef.trim().toUpperCase();
    if (cleaned) {
      onTrackReference(cleaned);
    } else {
      onNavigate('track');
    }
  }

  return (
    <div className="bg-[#F4F7FA]">
      {/* 1. FULL-BLEED ARCHITECTURAL HERO */}
      <section className="relative overflow-hidden bg-[#071526] text-white">
        <CivicImage
          src={HERO_IMAGE}
          alt="Modern civic city hall plaza and landscaped municipal boulevard in morning daylight"
          fallbackTitle="Municipal Civic Plaza"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#071526]/66 via-[#0B1F3A]/52 to-[#071526]/74"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-36 sm:pt-24 sm:pb-40 lg:pt-28 lg:pb-44">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Headline, description & primary actions */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6 flex flex-col items-center lg:items-start">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.12] text-white text-balance drop-shadow-[0_4px_16px_rgba(7,21,38,0.55)]">
                {t('hero_title')}
              </h1>
              <p className="text-base sm:text-lg text-slate-100/95 leading-relaxed max-w-2xl">
                {t('hero_subtitle')}
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-[#071526] bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#D97706] rounded-md shadow-[0_4px_0_#B45309,0_12px_24px_rgba(6,21,38,0.45)] active:translate-y-[2px] active:shadow-[0_2px_0_#B45309] transition-all whitespace-nowrap shrink-0"
                >
                  {t('footer_report_btn')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0369A1] rounded-md shadow-[0_4px_0_#075985,0_12px_24px_rgba(6,21,38,0.45)] active:translate-y-[2px] active:shadow-[0_2px_0_#075985] transition-all whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  {t('footer_track_btn')}
                </button>
              </div>
              <p className="pt-2 text-xs text-slate-200/90 flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1">
                <span>{t('hero_division')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t('hero_ref_prefix')} CT-{new Date().getFullYear()}
                </span>
              </p>
            </div>

            {/* Right: Circular Glowing Community & Field Team Medallion */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative flex flex-col items-center">
                <div
                  className="absolute -inset-5 rounded-full bg-gradient-to-tr from-[#0284C7]/45 via-[#14B8A6]/40 to-[#F59E0B]/40 blur-2xl pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="relative rounded-full p-2 bg-gradient-to-tr from-[#F59E0B] via-[#14B8A6] to-[#0EA5E9] shadow-[0_24px_60px_rgba(6,21,38,0.65)]"
                >
                  <div className="rounded-full p-1.5 bg-[#071526]/80 backdrop-blur-sm">
                    <div className="w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full overflow-hidden bg-[#0B1F3A]">
                      <CivicImage
                        src={HERO_SIDE_IMAGE}
                        alt="Smiling Sri Lankan citizens and a municipal officer using a smartphone together beside Beira Lake in Colombo"
                        fallbackTitle="CivicTrack Community"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>
                <span className="relative mt-4 font-display text-xs sm:text-sm font-semibold tracking-wide text-[#99F6E4] drop-shadow-[0_2px_6px_rgba(6,21,38,0.85)]">
                  {t('hero_circle_caption')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING METRICS & INSTANT TRACK BRIDGE */}
      <section className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="civic-glass-bridge rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Live Metrics Column */}
          <div className="lg:col-span-7 py-3.5 px-5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-center border-b lg:border-b-0 lg:border-r border-slate-200">
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A] tabular-nums leading-tight">
                {loading || !stats ? '—' : stats.total}
              </div>
              <div className="text-[11px] font-medium text-slate-600 mt-0.5">{t('stat_total')}</div>
            </div>
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-emerald-700 tabular-nums leading-tight">
                {loading || !stats ? '—' : stats.resolved}
              </div>
              <div className="text-[11px] font-medium text-slate-600 mt-0.5">{t('stat_resolved')}</div>
            </div>
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-amber-700 tabular-nums leading-tight">
                {loading || !stats ? '—' : stats.pending}
              </div>
              <div className="text-[11px] font-medium text-slate-600 mt-0.5">{t('stat_pending')}</div>
            </div>
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-[#0F766E] tabular-nums leading-tight">
                {loading || !stats ? '—' : `${resolutionRate}%`}
              </div>
              <div className="text-[11px] font-medium text-slate-600 mt-0.5">{t('stat_completion')}</div>
              <div className="mt-1 h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0D9488] to-[#10B981] rounded-full transition-all duration-500"
                  style={{ width: `${resolutionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* Instant Lookup Console */}
          <div className="lg:col-span-5 py-3.5 px-5 bg-slate-50/80 flex flex-col justify-center">
            <h2 className="font-display text-xs font-bold text-[#0B1F3A] mb-1.5">
              {t('quick_lookup_title')}
            </h2>
            <form onSubmit={handleQuickTrack} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={quickRef}
                  onChange={(e) => setQuickRef(e.target.value)}
                  placeholder="CT-2026-104218"
                  aria-label="Quick track reference number"
                  className="w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs sm:text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {t('quick_track_btn')}
              </button>
            </form>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
              <span>{t('quick_demo')}</span>
              {['CT-2026-104218', 'CT-2026-104195', 'CT-2026-104162'].map((ref) => (
                <button
                  key={ref}
                  type="button"
                  onClick={() => onTrackReference(ref)}
                  className="font-mono text-[#0F766E] hover:text-[#0B1F3A] underline underline-offset-2"
                >
                  {ref}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC BENTO: PUBLIC ISSUE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] tracking-tight text-balance">
              {t('home_cat_title')}
            </h2>
            <p className="text-slate-600 mt-2 text-base">{t('home_cat_subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
          >
            {t('home_submit_new')}
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Row 1: Two Flagship Photographic Cards */}
        {featuredCategories.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            {featuredCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('report')}
                className="civic-card-3d group lg:col-span-6 relative h-72 sm:h-80 rounded-xl overflow-hidden text-left border border-slate-200 bg-[#0B1F3A]"
              >
                <CivicImage
                  src={CATEGORY_IMAGES[cat.slug] || HERO_IMAGE}
                  alt={translateCategoryName(cat.slug, cat.name)}
                  fallbackTitle={translateCategoryName(cat.slug, cat.name)}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#071526]/92 via-[#071526]/45 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-lg bg-white/15 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center">
                      <CategoryIcon icon={cat.icon} className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#99F6E4] tabular-nums">
                      {cat.reportCount ?? 0} {t('home_reports_logged')}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#FDE68A] transition-colors">
                      {translateCategoryName(cat.slug, cat.name)}
                    </h3>
                    <p className="text-sm text-slate-200 mt-1.5 max-w-md leading-relaxed">
                      {translateCategoryDesc(cat.slug, cat.description)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Row 2: Four Wide Landscape Dual-Color Gradient Category Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {secondaryCategories.map((cat) => {
            const themeBySlug: Record<
              string,
              {
                cardGradient: string;
                photoFadeDesktop: string;
                photoFadeMobile: string;
                iconBg: string;
                border: string;
                ctaText: string;
              }
            > = {
              'garbage-collection': {
                cardGradient: 'bg-gradient-to-br from-[#065F46] via-[#047857] to-[#0F766E]',
                photoFadeDesktop: 'from-[#065F46]/90 via-[#065F46]/20 to-transparent',
                photoFadeMobile: 'from-[#065F46] via-[#065F46]/30 to-transparent',
                iconBg: 'bg-emerald-400/25 border-emerald-200/40 text-emerald-50',
                border: 'border-emerald-700/40 hover:border-emerald-300',
                ctaText: 'text-emerald-100 group-hover:text-white',
              },
              'blocked-drains': {
                cardGradient: 'bg-gradient-to-br from-[#0B1F3A] via-[#1E3A5F] to-[#B45309]',
                photoFadeDesktop: 'from-[#0B1F3A]/90 via-[#0B1F3A]/20 to-transparent',
                photoFadeMobile: 'from-[#0B1F3A] via-[#0B1F3A]/30 to-transparent',
                iconBg: 'bg-amber-400/25 border-amber-200/40 text-amber-50',
                border: 'border-[#1E3A5F]/50 hover:border-amber-300',
                ctaText: 'text-amber-100 group-hover:text-white',
              },
              'water-leakage': {
                cardGradient: 'bg-gradient-to-br from-[#0C4A6E] via-[#0284C7] to-[#0E7490]',
                photoFadeDesktop: 'from-[#0C4A6E]/90 via-[#0C4A6E]/20 to-transparent',
                photoFadeMobile: 'from-[#0C4A6E] via-[#0C4A6E]/30 to-transparent',
                iconBg: 'bg-sky-300/25 border-sky-200/40 text-sky-50',
                border: 'border-sky-700/40 hover:border-cyan-300',
                ctaText: 'text-cyan-100 group-hover:text-white',
              },
              'other-public-issues': {
                cardGradient: 'bg-gradient-to-br from-[#312E81] via-[#4338CA] to-[#BE123C]',
                photoFadeDesktop: 'from-[#312E81]/90 via-[#312E81]/20 to-transparent',
                photoFadeMobile: 'from-[#312E81] via-[#312E81]/30 to-transparent',
                iconBg: 'bg-rose-300/25 border-rose-200/40 text-rose-50',
                border: 'border-indigo-700/40 hover:border-rose-300',
                ctaText: 'text-rose-100 group-hover:text-white',
              },
            };
            const theme = themeBySlug[cat.slug] ?? {
              cardGradient: 'bg-gradient-to-br from-[#0B1F3A] to-[#0F766E]',
              photoFadeDesktop: 'from-[#0B1F3A]/90 via-[#0B1F3A]/20 to-transparent',
              photoFadeMobile: 'from-[#0B1F3A] via-[#0B1F3A]/30 to-transparent',
              iconBg: 'bg-white/20 border-white/30 text-white',
              border: 'border-slate-700/40 hover:border-teal-300',
              ctaText: 'text-teal-100 group-hover:text-white',
            };

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('report')}
                className={`civic-card-3d group text-left rounded-xl overflow-hidden border ${theme.border} ${theme.cardGradient} flex flex-col sm:flex-row items-stretch text-white shadow-md min-h-[220px]`}
              >
                <div className="relative h-52 sm:h-auto sm:w-[46%] shrink-0 overflow-hidden bg-[#071526]">
                  <CivicImage
                    src={CATEGORY_IMAGES[cat.slug] || HERO_IMAGE}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className={`sm:hidden absolute inset-0 bg-gradient-to-t ${theme.photoFadeMobile}`}
                    aria-hidden="true"
                  />
                  <div
                    className={`hidden sm:block absolute inset-0 bg-gradient-to-l ${theme.photoFadeDesktop}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`absolute top-3 left-3 w-10 h-10 rounded-lg backdrop-blur-md border flex items-center justify-center shadow-sm ${theme.iconBg}`}
                  >
                    <CategoryIcon icon={cat.icon} className="w-5 h-5" />
                  </span>
                </div>

                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-semibold text-white/90 tabular-nums">
                        {cat.reportCount ?? 0} {t('home_cases')}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-[#FDE68A] transition-colors leading-snug">
                      {translateCategoryName(cat.slug, cat.name)}
                    </h3>
                    <p className="text-sm text-white/85 mt-2 leading-relaxed">
                      {translateCategoryDesc(cat.slug, cat.description)}
                    </p>
                  </div>
                  <div
                    className={`mt-5 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-semibold ${theme.ctaText}`}
                  >
                    <span>{t('home_file_report')}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. EDITORIAL FEATURE: DARK NAVY 3-STAGE WORKFLOW BAND */}
      <section className="relative bg-gradient-to-br from-[#071526] via-[#0B1F3A] to-[#0E3A5F] text-white border-y border-[#1D3F6E] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                {t('home_steps_title')}
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">{t('home_steps_subtitle')}</p>
              <div className="rounded-xl overflow-hidden border border-white/15 h-56 mt-4">
                <CivicImage
                  src={ABOUT_IMAGE}
                  alt="Municipal engineers inspecting city roadway with a digital tablet"
                  fallbackTitle="Field Inspection Operations"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white/[0.06] border border-white/12 rounded-xl p-6 flex items-start gap-5">
                <div className="w-12 h-12 rounded-lg bg-[#F59E0B] text-[#071526] font-display font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums shadow-md">
                  01
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#FDE68A] font-medium">
                    <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('step1_kicker')}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{t('step1_title')}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{t('step1_desc')}</p>
                </div>
              </div>

              <div className="bg-white/[0.06] border border-white/12 rounded-xl p-6 flex items-start gap-5 lg:ml-6">
                <div className="w-12 h-12 rounded-lg bg-[#0284C7] text-white font-display font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums shadow-md">
                  02
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#7DD3FC] font-medium">
                    <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('step2_kicker')}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{t('step2_title')}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{t('step2_desc')}</p>
                </div>
              </div>

              <div className="bg-white/[0.06] border border-white/12 rounded-xl p-6 flex items-start gap-5 lg:ml-12">
                <div className="w-12 h-12 rounded-lg bg-[#14B8A6] text-[#071526] font-display font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums shadow-md">
                  03
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#99F6E4] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('step3_kicker')}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{t('step3_title')}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{t('step3_desc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MAGAZINE SPOTLIGHT + LIVE DISPATCH LEDGER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
              {t('home_activity_title')}
            </h2>
            <p className="text-slate-600 mt-2 text-base">{t('home_activity_subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('track')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
          >
            {t('home_open_tracker')}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-7 h-96 bg-slate-200 rounded-xl" />
            <div className="lg:col-span-5 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-20 bg-slate-200 rounded-xl" />
              ))}
            </div>
          </div>
        ) : !spotlightReport ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-600">
            {t('home_no_reports')}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Featured Case Spotlight */}
            <article className="civic-card-3d lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-64 sm:h-72 overflow-hidden bg-slate-100">
                  <CivicImage
                    src={CATEGORY_IMAGES[spotlightReport.categorySlug] || HERO_IMAGE}
                    alt={spotlightReport.title}
                    fallbackTitle={spotlightReport.categoryName}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#071526]/70 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-white">
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {t('home_featured_case')} · {spotlightReport.referenceNo}
                    </span>
                    <StatusBadge status={spotlightReport.status} />
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-[#0B1F3A] leading-snug">
                    {spotlightReport.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <span>
                      {translateCategoryName(
                        spotlightReport.categorySlug,
                        spotlightReport.categoryName,
                      )}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {spotlightReport.location}, {translateDistrict(spotlightReport.district)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(spotlightReport.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">
                    {spotlightReport.description}
                  </p>
                  {spotlightReport.officerRemarks && (
                    <div className="p-4 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-sm text-[#0F766E] leading-relaxed">
                      <strong className="text-[#0B1F3A]">{t('home_latest_officer_note')} </strong>
                      {spotlightReport.officerRemarks}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 sm:px-8 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {t('home_updated')} {formatDate(spotlightReport.updatedAt)}
                </span>
                <button
                  type="button"
                  onClick={() => onTrackReference(spotlightReport.referenceNo)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0B1F3A]"
                >
                  {t('home_inspect_timeline')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>

            {/* Right: Compact Live Dispatch Ledger */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {ledgerReports.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTrackReference(item.referenceNo)}
                  className="civic-card-3d group text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <CivicImage
                      src={CATEGORY_IMAGES[item.categorySlug] || HERO_IMAGE}
                      alt={item.title}
                      fallbackTitle={item.categoryName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {item.referenceNo}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#0B1F3A] group-hover:text-[#0284C7] transition-colors truncate">
                      {item.title}
                    </h4>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                      <span>{translateDistrict(item.district)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(item.createdAt)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. EXHIBITION CLOSING CALL-TO-ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl bg-gradient-to-r from-[#091E36] via-[#0E3A5F] to-[#0F766E] p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-lg border border-white/10">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#99F6E4]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t('home_cta_kicker')}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t('home_cta_title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {t('home_cta_desc')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-[#071526] bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#D97706] rounded-md shadow-[0_3px_0_#B45309] active:translate-y-[2px] transition-all whitespace-nowrap shrink-0"
            >
              {t('footer_report_btn')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-6 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {t('home_learn_how')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
