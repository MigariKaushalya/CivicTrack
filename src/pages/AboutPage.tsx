import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileSearch,
  Globe,
  MessageSquare,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { ABOUT_IMAGE, type AppPage } from '../types.ts';
import { CivicImage } from '../components/ui.tsx';
import { CivicTrackVideoPlayer } from '../components/CivicTrackVideoPlayer.tsx';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';

const ABOUT_HERO_BG = '/src/assets/images/sl_about_hero_colombo_1798534438861.jpg';
const ABOUT_RESIDENTS_CIRCLE = '/src/assets/images/sl_about_residents_circle_1798534439094.jpg';
const ABOUT_MISSION_PHOTO = '/src/assets/images/sl_about_mission_community_1798534439181.jpg';
const ABOUT_OPS_ROOM_PHOTO = '/src/assets/images/sl_track_banner_1798531013865.jpg';

type RoleKey = 'residents' | 'officers' | 'admins';

interface RoleShowcaseItem {
  key: RoleKey;
  index: string;
  titleKey: MessageKey;
  descKey: MessageKey;
  points: MessageKey[];
  image: string;
  imageAlt: string;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_SHOWCASE: RoleShowcaseItem[] = [
  {
    key: 'residents',
    index: '01',
    titleKey: 'about_role_residents',
    descKey: 'about_role_residents_desc',
    points: ['about_role_res_point1', 'about_role_res_point2', 'about_role_res_point3'],
    image: ABOUT_RESIDENTS_CIRCLE,
    imageAlt: 'Sri Lankan neighborhood residents checking civic report updates together on a phone',
    gradient: 'bg-gradient-to-br from-[#065F46] via-[#047857] to-[#0F766E]',
    icon: Users,
  },
  {
    key: 'officers',
    index: '02',
    titleKey: 'about_role_officers',
    descKey: 'about_role_officers_desc',
    points: ['about_role_off_point1', 'about_role_off_point2', 'about_role_off_point3'],
    image: ABOUT_IMAGE,
    imageAlt: 'Municipal field engineers inspecting urban road conditions with a tablet',
    gradient: 'bg-gradient-to-br from-[#0C4A6E] via-[#0284C7] to-[#0E7490]',
    icon: CheckCircle2,
  },
  {
    key: 'admins',
    index: '03',
    titleKey: 'about_role_admins',
    descKey: 'about_role_admins_desc',
    points: ['about_role_adm_point1', 'about_role_adm_point2', 'about_role_adm_point3'],
    image: ABOUT_OPS_ROOM_PHOTO,
    imageAlt: 'Colombo municipal operations control room coordinating district dispatch',
    gradient: 'bg-gradient-to-br from-[#0B1F3A] via-[#1E3A5F] to-[#B45309]',
    icon: ShieldCheck,
  },
];

interface SlaRow {
  slug: string;
  fallbackName: string;
  ackKey: MessageKey;
  inspectionKey: MessageKey;
  priorityKey: MessageKey;
  barWidth: string;
  barColor: string;
}

const SLA_ROWS: SlaRow[] = [
  {
    slug: 'water-leakage',
    fallbackName: 'Water Leakage',
    ackKey: 'about_t_4h',
    inspectionKey: 'about_t_24h',
    priorityKey: 'about_sla_urgent',
    barWidth: 'w-full',
    barColor: 'bg-rose-500',
  },
  {
    slug: 'blocked-drains',
    fallbackName: 'Blocked Drains',
    ackKey: 'about_t_8h',
    inspectionKey: 'about_t_24_48h',
    priorityKey: 'about_sla_high',
    barWidth: 'w-4/5',
    barColor: 'bg-amber-500',
  },
  {
    slug: 'garbage-collection',
    fallbackName: 'Garbage Collection',
    ackKey: 'about_t_12h',
    inspectionKey: 'about_t_next_shift',
    priorityKey: 'about_sla_scheduled',
    barWidth: 'w-3/5',
    barColor: 'bg-emerald-500',
  },
  {
    slug: 'damaged-streetlights',
    fallbackName: 'Damaged Streetlights',
    ackKey: 'about_t_1d',
    inspectionKey: 'about_t_2_4d',
    priorityKey: 'about_sla_standard',
    barWidth: 'w-2/5',
    barColor: 'bg-sky-500',
  },
  {
    slug: 'road-damage-potholes',
    fallbackName: 'Road Damage & Potholes',
    ackKey: 'about_t_1d',
    inspectionKey: 'about_t_3_5d',
    priorityKey: 'about_sla_standard',
    barWidth: 'w-2/5',
    barColor: 'bg-indigo-500',
  },
];

export function AboutPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const { t, translateCategoryName } = useI18n();
  const [activeRoleKey, setActiveRoleKey] = useState<RoleKey>('residents');

  const activeRole = ROLE_SHOWCASE.find((r) => r.key === activeRoleKey) ?? ROLE_SHOWCASE[0];

  const principles: { num: string; titleKey: MessageKey; descKey: MessageKey; icon: React.ComponentType<{ className?: string }> }[] = [
    { num: '01', titleKey: 'about_p1_title', descKey: 'about_p1_desc', icon: Eye },
    { num: '02', titleKey: 'about_p2_title', descKey: 'about_p2_desc', icon: Zap },
    { num: '03', titleKey: 'about_p3_title', descKey: 'about_p3_desc', icon: MessageSquare },
    { num: '04', titleKey: 'about_p4_title', descKey: 'about_p4_desc', icon: Globe },
  ];

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Cinematic Navy-to-Teal Hero Banner with Circular Medallion */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071526] via-[#0B1F3A] to-[#0F766E] text-white">
        <div className="absolute inset-0">
          <CivicImage
            src={ABOUT_HERO_BG}
            alt="Colombo civic square and sunlit park walkway"
            fallbackTitle="CivicTrack Sri Lanka"
            className="w-full h-full object-cover opacity-25"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#071526]/95 via-[#0B1F3A]/85 to-[#0F766E]/70"
            aria-hidden="true"
          />
        </div>

        {/* Tri-color top hairline accent */}
        <div
          className="relative h-1 w-full bg-gradient-to-r from-[#F59E0B] via-[#0D9488] to-[#0284C7]"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm font-semibold text-amber-300 tracking-wide">
                {t('about_kicker')}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.14] tracking-tight text-white text-balance">
                {t('about_title')}
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {t('about_body')}
              </p>
              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {t('footer_report_btn')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {t('about_contact_btn')}
                </button>
              </div>
            </div>

            {/* Right Glowing Circular Medallion */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
              <div className="relative group">
                <div
                  className="absolute -inset-2 rounded-full bg-gradient-to-tr from-[#F59E0B] via-[#14B8A6] to-[#0284C7] opacity-65 blur-xl group-hover:opacity-85 transition-opacity duration-500"
                  aria-hidden="true"
                />
                <div className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full p-1.5 bg-gradient-to-tr from-[#F59E0B] via-[#14B8A6] to-[#0284C7] shadow-2xl">
                  <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#0B1F3A] bg-[#0B1F3A]">
                    <CivicImage
                      src={ABOUT_RESIDENTS_CIRCLE}
                      alt="Sri Lankan residents and civic volunteer collaborating with a smartphone map"
                      fallbackTitle="Community Collaboration"
                      className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs font-medium text-teal-100/90 text-center lg:text-right tracking-wide">
                {t('about_hero_caption')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Compact Floating Promise Strip */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10 relative z-10">
        <div className="bg-white border border-slate-200 rounded-xl shadow-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="py-4 px-6 text-center sm:text-left">
            <div className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums">
              {t('about_promise_1_value')}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t('about_promise_1_label')}
            </div>
          </div>
          <div className="py-4 px-6 text-center sm:text-left">
            <div className="font-display text-2xl font-extrabold text-[#0F766E] tabular-nums">
              {t('about_promise_2_value')}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t('about_promise_2_label')}
            </div>
          </div>
          <div className="py-4 px-6 text-center sm:text-left">
            <div className="font-display text-2xl font-extrabold text-[#0284C7] tabular-nums">
              {t('about_promise_3_value')}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t('about_promise_3_label')}
            </div>
          </div>
        </div>
      </div>

      {/* 3. How CivicTrack Works — Interactive Video Walkthrough */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-sm font-semibold text-[#0F766E]">{t('about_video_kicker')}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-1 text-balance leading-[1.16]">
            {t('about_video_heading')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            {t('about_video_subtitle')}
          </p>
        </div>
        <CivicTrackVideoPlayer />
      </section>

      {/* 4. Interactive Role Showcase (Asymmetric Split Panel) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-semibold text-[#0F766E]">{t('about_roles_kicker')}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-1 text-balance">
            {t('about_roles_heading')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            {t('about_roles_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Role Selector List */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {ROLE_SHOWCASE.map((role) => {
              const Icon = role.icon;
              const isActive = role.key === activeRoleKey;
              return (
                <button
                  key={role.key}
                  type="button"
                  onClick={() => setActiveRoleKey(role.key)}
                  className={`text-left w-full p-5 rounded-xl border transition-all duration-200 flex items-start gap-4 ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                      : 'bg-white text-[#0B1F3A] border-slate-200 hover:border-[#0D9488]/60 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold tabular-nums pt-0.5 shrink-0 ${
                      isActive ? 'text-amber-300' : 'text-[#0F766E]'
                    }`}
                  >
                    {role.index}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold truncate">
                        {t(role.titleKey)}
                      </span>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-teal-300' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p
                      className={`text-xs mt-1.5 line-clamp-2 leading-relaxed ${
                        isActive ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {t(role.descKey)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Horizontal Dual-Color Gradient Feature Card */}
          <div
            className={`lg:col-span-8 rounded-2xl overflow-hidden shadow-lg text-white flex flex-col md:flex-row items-stretch transition-colors duration-300 ${activeRole.gradient}`}
          >
            <div className="md:w-[46%] relative min-h-[240px] md:min-h-full overflow-hidden bg-slate-900">
              <CivicImage
                src={activeRole.image}
                alt={activeRole.imageAlt}
                fallbackTitle={t(activeRole.titleKey)}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:w-[54%] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="text-xs font-mono font-semibold text-amber-200 tabular-nums">
                  {activeRole.index} / 03
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                  {t(activeRole.titleKey)}
                </h3>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {t(activeRole.descKey)}
                </p>

                <ul className="pt-2 space-y-2.5">
                  {activeRole.points.map((ptKey) => (
                    <li key={ptKey} className="flex items-start gap-2.5 text-sm text-white/95">
                      <Check
                        className="w-4 h-4 text-amber-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{t(ptKey)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(activeRole.key === 'residents' ? 'report' : 'login')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {activeRole.key === 'residents' ? t('footer_report_btn') : t('nav_sign_in')}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Mission Photo + 4 Editorial Commitments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden shadow-md min-h-[280px] bg-slate-200">
            <CivicImage
              src={ABOUT_MISSION_PHOTO}
              alt="Municipal officer discussing road and streetlight plans with neighborhood elders"
              fallbackTitle="Community Partnership"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#0F766E]">{t('about_mission_kicker')}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-1 text-balance leading-[1.16]">
                {t('about_mission_title')}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-2xl">
                {t('about_mission_body')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-2 border-t border-slate-200">
              {principles.map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.num} className="pt-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#0F766E] tabular-nums">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{p.num}.</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      {t(p.titleKey)}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{t(p.descKey)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Visual Service Response Targets Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A] tracking-tight">
                {t('about_targets_title')}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{t('about_targets_subtitle')}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>{t('footer_24h')}</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-8 py-3 bg-slate-50 text-xs font-semibold text-slate-500">
              <div className="col-span-4">{t('about_col_category')}</div>
              <div className="col-span-3">{t('about_col_ack')}</div>
              <div className="col-span-3">{t('about_col_inspection')}</div>
              <div className="col-span-2">{t('about_col_priority')}</div>
            </div>

            {SLA_ROWS.map((row) => (
              <div
                key={row.slug}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center px-6 sm:px-8 py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="md:col-span-4 font-semibold text-[#0B1F3A] text-sm">
                  {translateCategoryName(row.slug, row.fallbackName)}
                </div>
                <div className="md:col-span-3 text-sm text-slate-700 font-mono tabular-nums">
                  <span className="md:hidden text-xs font-sans text-slate-500 mr-2">
                    {t('about_col_ack')}:
                  </span>
                  {t(row.ackKey)}
                </div>
                <div className="md:col-span-3 text-sm text-slate-700 font-mono tabular-nums">
                  <span className="md:hidden text-xs font-sans text-slate-500 mr-2">
                    {t('about_col_inspection')}:
                  </span>
                  {t(row.inspectionKey)}
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-600">{t(row.priorityKey)}</span>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${row.barColor} ${row.barWidth}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Closing Call-to-Action Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-2xl bg-gradient-to-r from-[#071526] via-[#0B1F3A] to-[#0F766E] p-8 sm:p-10 lg:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
              {t('about_cta_title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {t('about_cta_desc')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {t('footer_report_btn')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <FileSearch className="w-4 h-4" aria-hidden="true" />
              {t('footer_track_btn')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
