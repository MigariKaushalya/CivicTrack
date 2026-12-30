import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  FileSearch,
  MapPin,
  MessageSquare,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';

interface VideoScene {
  id: string;
  num: string;
  urlPath: string;
  titleKey: MessageKey;
  captionKey: MessageKey;
}

const SCENE_DURATION_MS = 6000;

const SCENES: VideoScene[] = [
  {
    id: 'home-lang',
    num: '01',
    urlPath: 'civictrack.lk/',
    titleKey: 'about_video_s1_title',
    captionKey: 'about_video_s1_caption',
  },
  {
    id: 'report-form',
    num: '02',
    urlPath: 'civictrack.lk/report',
    titleKey: 'about_video_s2_title',
    captionKey: 'about_video_s2_caption',
  },
  {
    id: 'reference-code',
    num: '03',
    urlPath: 'civictrack.lk/report/success',
    titleKey: 'about_video_s3_title',
    captionKey: 'about_video_s3_caption',
  },
  {
    id: 'admin-dispatch',
    num: '04',
    urlPath: 'civictrack.lk/admin-dashboard',
    titleKey: 'about_video_s4_title',
    captionKey: 'about_video_s4_caption',
  },
  {
    id: 'officer-reply',
    num: '05',
    urlPath: 'civictrack.lk/officer-dashboard',
    titleKey: 'about_video_s5_title',
    captionKey: 'about_video_s5_caption',
  },
  {
    id: 'public-track',
    num: '06',
    urlPath: 'civictrack.lk/track?ref=CT-2026-104218',
    titleKey: 'about_video_s6_title',
    captionKey: 'about_video_s6_caption',
  },
];

const TOTAL_SECONDS = (SCENES.length * SCENE_DURATION_MS) / 1000;

function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(seconds)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function AnimatedCursor({
  leftPct,
  topPct,
  clicking = false,
}: {
  leftPct: number;
  topPct: number;
  clicking?: boolean;
}) {
  return (
    <div
      className="pointer-events-none absolute z-30 transition-all duration-700 ease-out"
      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
      aria-hidden="true"
    >
      {clicking && (
        <span className="absolute -inset-2 rounded-full bg-amber-400/50 animate-ping" />
      )}
      <MousePointer2
        className={`w-5 h-5 sm:w-6 sm:h-6 text-[#071526] fill-white drop-shadow-lg transition-transform duration-150 ${
          clicking ? 'scale-90' : 'scale-100'
        }`}
      />
    </div>
  );
}

function MiniBrowserFrame({
  urlPath,
  children,
}: {
  urlPath: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full h-full flex flex-col rounded-lg sm:rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] shadow-2xl">
      {/* Browser Top Chrome */}
      <div className="h-7 sm:h-8 bg-slate-100 border-b border-slate-200 px-3 flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-rose-400" />
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-400" />
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400" />
        </div>
        <div className="ml-2 flex-1 max-w-md bg-white border border-slate-200 rounded px-2.5 py-0.5 text-[10px] sm:text-[11px] font-mono text-slate-500 truncate">
          https://{urlPath}
        </div>
      </div>
      {/* App Viewport */}
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function MiniTopNav({
  active = 'home',
  highlightLang = false,
  highlightReport = false,
  highlightTrack = false,
}: {
  active?: 'home' | 'track' | 'about' | 'report' | 'admin' | 'officer';
  highlightLang?: boolean;
  highlightReport?: boolean;
  highlightTrack?: boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <div className="h-9 sm:h-10 bg-gradient-to-r from-[#091E36] via-[#0E3A5F] to-[#0F5C6E] px-3 sm:px-4 flex items-center justify-between gap-2 text-white shrink-0">
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-teal-400/25 border border-teal-300/40 flex items-center justify-center text-[8px] font-extrabold text-amber-300">
          CT
        </div>
        <span className="font-display font-extrabold text-[11px] sm:text-xs tracking-tight">
          CivicTrack
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-3 text-[10px] font-medium text-slate-200">
        <span className={active === 'home' ? 'text-white font-bold' : ''}>{t('nav_home')}</span>
        <span
          className={`${active === 'track' ? 'text-white font-bold' : ''} ${
            highlightTrack ? 'ring-2 ring-sky-300 rounded px-1.5 py-0.5 bg-sky-500/30 text-white' : ''
          }`}
        >
          {t('nav_track')}
        </span>
        <span className={active === 'about' ? 'text-white font-bold' : ''}>{t('nav_about')}</span>
        <span>{t('nav_contact')}</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div
          className={`flex items-center gap-0.5 rounded px-1 py-0.5 text-[8px] sm:text-[9px] font-semibold bg-white/10 transition-all ${
            highlightLang ? 'ring-2 ring-amber-300 scale-105 bg-white/20' : ''
          }`}
        >
          <span className={lang === 'en' ? 'bg-amber-400 text-[#071526] px-1 rounded' : 'px-1 text-slate-200'}>
            EN
          </span>
          <span className={lang === 'si' ? 'bg-amber-400 text-[#071526] px-1 rounded' : 'px-1 text-slate-200'}>
            සිං
          </span>
          <span className={lang === 'ta' ? 'bg-amber-400 text-[#071526] px-1 rounded' : 'px-1 text-slate-200'}>
            த
          </span>
        </div>
        <span
          className={`px-2 py-0.5 sm:py-1 rounded text-[9px] sm:text-[10px] font-bold bg-[#F59E0B] text-[#071526] transition-all ${
            highlightReport ? 'ring-2 ring-white scale-105 shadow-lg' : ''
          }`}
        >
          {t('nav_report_issue')}
        </span>
      </div>
    </div>
  );
}

function SceneScreen({ sceneId, progress }: { sceneId: string; progress: number }) {
  const { t, translateCategoryName } = useI18n();
  const phase1 = progress > 0.18;
  const phase2 = progress > 0.45;
  const phase3 = progress > 0.72;

  /* SCENE 01: HOME + LANGUAGE SWITCH + REPORT BUTTON */
  if (sceneId === 'home-lang') {
    return (
      <MiniBrowserFrame urlPath="civictrack.lk/">
        <div className="h-full flex flex-col">
          <MiniTopNav
            active="home"
            highlightLang={phase1 && !phase2}
            highlightReport={phase2}
          />
          <div className="flex-1 bg-gradient-to-br from-[#071526] via-[#0B1F3A] to-[#0F766E] p-3 sm:p-5 flex items-center justify-between gap-4 text-white">
            <div className="space-y-2 max-w-[62%]">
              <div className="text-[9px] sm:text-[10px] text-amber-300 font-semibold">
                {t('hero_division')}
              </div>
              <div className="font-display text-sm sm:text-xl font-extrabold leading-tight">
                {t('hero_title')}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <span
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded bg-[#F59E0B] text-[#071526] font-bold text-[9px] sm:text-[11px] transition-transform ${
                    phase3 ? 'ring-2 ring-white scale-105 shadow-xl' : ''
                  }`}
                >
                  {t('footer_report_btn')}
                </span>
                <span className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded bg-[#0284C7] text-white font-semibold text-[9px] sm:text-[11px]">
                  {t('footer_track_btn')}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-center gap-2 pr-2">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full p-1 bg-gradient-to-tr from-[#F59E0B] via-[#14B8A6] to-[#0284C7] shadow-xl">
                <div className="w-full h-full rounded-full bg-[#0B1F3A] flex flex-col items-center justify-center text-center p-2">
                  <span className="text-[9px] font-mono text-amber-300 font-bold">24 / 7</span>
                  <span className="text-[10px] font-display font-bold text-white leading-tight mt-0.5">
                    EN · සිංහල · தமிழ்
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating mini metrics strip */}
          <div className="bg-white border-t border-slate-200 px-3 sm:px-5 py-2 grid grid-cols-4 gap-2 text-center shrink-0">
            <div>
              <div className="text-xs sm:text-sm font-display font-extrabold text-[#0B1F3A] tabular-nums">10</div>
              <div className="text-[8px] sm:text-[9px] text-slate-500 truncate">{t('stat_total')}</div>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-display font-extrabold text-emerald-700 tabular-nums">3</div>
              <div className="text-[8px] sm:text-[9px] text-slate-500 truncate">{t('stat_resolved')}</div>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-display font-extrabold text-amber-600 tabular-nums">6</div>
              <div className="text-[8px] sm:text-[9px] text-slate-500 truncate">{t('stat_pending')}</div>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-display font-extrabold text-[#0284C7] tabular-nums">30%</div>
              <div className="text-[8px] sm:text-[9px] text-slate-500 truncate">{t('stat_completion')}</div>
            </div>
          </div>

          <AnimatedCursor
            leftPct={phase2 ? 89 : phase1 ? 74 : 45}
            topPct={phase2 ? 12 : phase1 ? 12 : 55}
            clicking={phase3 || (progress > 0.25 && progress < 0.35)}
          />
        </div>
      </MiniBrowserFrame>
    );
  }

  /* SCENE 02: REPORT ISSUE FORM FILLING STEP-BY-STEP */
  if (sceneId === 'report-form') {
    return (
      <MiniBrowserFrame urlPath="civictrack.lk/report">
        <div className="h-full flex flex-col">
          <MiniTopNav active="report" />
          <div className="flex-1 p-3 sm:p-4 bg-[#F8FAFC] flex items-center justify-center">
            <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-sm space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="font-display font-bold text-xs sm:text-sm text-[#0B1F3A]">
                  {t('report_title')}
                </div>
                <span className="text-[9px] font-mono text-[#0F766E] font-semibold">
                  Step 1 / 2
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] sm:text-xs">
                <div
                  className={`p-1.5 sm:p-2 rounded border transition-all ${
                    phase1 ? 'border-[#0D9488] bg-[#F0FDFA]/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-[9px] font-semibold text-slate-500">{t('report_issue_title')}</div>
                  <div className="font-medium text-[#0B1F3A] truncate mt-0.5">
                    {phase1 ? 'Deep pothole near main bus halt' : '—'}
                  </div>
                </div>

                <div
                  className={`p-1.5 sm:p-2 rounded border transition-all ${
                    phase1 ? 'border-[#0D9488] bg-[#F0FDFA]/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-[9px] font-semibold text-slate-500">{t('report_category')}</div>
                  <div className="font-medium text-[#0B1F3A] truncate mt-0.5">
                    {phase1 ? translateCategoryName('road-damage-potholes', 'Road Damage & Potholes') : '—'}
                  </div>
                </div>

                <div
                  className={`p-1.5 sm:p-2 rounded border flex items-center gap-1.5 transition-all ${
                    phase2 ? 'border-[#0D9488] bg-[#F0FDFA]/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[9px] font-semibold text-slate-500">{t('report_district')}</div>
                    <div className="font-medium text-[#0B1F3A] truncate">
                      {phase2 ? 'Galle Road · Central District' : '—'}
                    </div>
                  </div>
                </div>

                <div
                  className={`p-1.5 sm:p-2 rounded border flex items-center gap-2 transition-all ${
                    phase2 ? 'border-emerald-400 bg-emerald-50/70' : 'border-dashed border-slate-300 bg-slate-50'
                  }`}
                >
                  <Camera className={`w-3.5 h-3.5 shrink-0 ${phase2 ? 'text-emerald-700' : 'text-slate-400'}`} />
                  <div className="truncate font-medium text-[10px]">
                    {phase2 ? (
                      <span className="text-emerald-800">road_photo_01.jpg ✓</span>
                    ) : (
                      <span className="text-slate-500">{t('report_choose_image')}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <span
                  className={`px-3 sm:px-4 py-1.5 rounded bg-[#0F766E] text-white font-bold text-[10px] sm:text-xs transition-all ${
                    phase3 ? 'ring-2 ring-amber-400 scale-105 shadow-md' : ''
                  }`}
                >
                  {t('report_submit_btn')}
                </span>
              </div>
            </div>
          </div>

          <AnimatedCursor
            leftPct={phase3 ? 78 : phase2 ? 64 : 30}
            topPct={phase3 ? 74 : phase2 ? 58 : 38}
            clicking={phase3}
          />
        </div>
      </MiniBrowserFrame>
    );
  }

  /* SCENE 03: SUCCESS CONFIRMATION & REFERENCE CODE */
  if (sceneId === 'reference-code') {
    return (
      <MiniBrowserFrame urlPath="civictrack.lk/report/success">
        <div className="h-full flex flex-col">
          <MiniTopNav active="report" />
          <div className="flex-1 p-3 sm:p-5 bg-[#F8FAFC] flex items-center justify-center">
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-md text-center space-y-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="font-display text-sm sm:text-lg font-extrabold text-[#0B1F3A]">
                {t('report_success_title')}
              </div>

              <div className="mx-auto max-w-xs p-2.5 sm:p-3 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-between gap-2">
                <span className="font-mono text-sm sm:text-lg font-extrabold text-[#0F766E] tabular-nums">
                  CT-2026-104218
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[9px] sm:text-[10px] font-bold transition-all ${
                    phase2
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-[#99F6E4] text-[#0F766E]'
                  }`}
                >
                  <Copy className="w-3 h-3" />
                  {phase2 ? t('report_copied') : t('report_copy')}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <span
                  className={`px-3 py-1.5 rounded bg-[#0284C7] text-white font-semibold text-[10px] sm:text-xs transition-all ${
                    phase3 ? 'ring-2 ring-amber-300 scale-105' : ''
                  }`}
                >
                  {t('report_track_this')}
                </span>
                <span className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 font-semibold text-[10px] sm:text-xs">
                  {t('report_go_dashboard')}
                </span>
              </div>
            </div>
          </div>

          <AnimatedCursor
            leftPct={phase3 ? 38 : phase2 ? 66 : 52}
            topPct={phase3 ? 72 : phase2 ? 54 : 54}
            clicking={phase2 || phase3}
          />
        </div>
      </MiniBrowserFrame>
    );
  }

  /* SCENE 04: ADMIN DASHBOARD DISPATCH & ASSIGNMENT */
  if (sceneId === 'admin-dispatch') {
    return (
      <MiniBrowserFrame urlPath="civictrack.lk/admin-dashboard">
        <div className="h-full flex flex-col">
          <MiniTopNav active="admin" />
          <div className="flex-1 p-3 sm:p-4 bg-[#F8FAFC] flex flex-col gap-2.5 overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold text-[#0B1F3A]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                <span>{t('admin_title')}</span>
              </div>
              <div className="flex gap-1 text-[9px] font-semibold">
                <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600">{t('admin_tab_overview')}</span>
                <span className="px-2 py-0.5 rounded bg-[#0B1F3A] text-white">{t('admin_tab_reports')}</span>
                <span className="hidden sm:inline px-2 py-0.5 rounded bg-slate-200 text-slate-600">{t('admin_tab_users')}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 flex-1 min-h-0">
              {/* Mini Reports Queue */}
              <div className="sm:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden text-[9px] sm:text-[10px]">
                <div className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600 grid grid-cols-12 border-b border-slate-200">
                  <span className="col-span-4">{t('dash_col_ref')}</span>
                  <span className="col-span-5">{t('dash_col_short_title')}</span>
                  <span className="col-span-3">{t('dash_col_status')}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  <div className="px-2.5 py-2 grid grid-cols-12 items-center bg-[#F0FDFA] font-semibold">
                    <span className="col-span-4 font-mono text-[#0F766E]">CT-104218</span>
                    <span className="col-span-5 truncate text-[#0B1F3A]">Bus halt pothole</span>
                    <span className="col-span-3 text-blue-700">
                      {phase3 ? t('status_in_progress') : t('status_submitted')}
                    </span>
                  </div>
                  <div className="px-2.5 py-2 grid grid-cols-12 items-center">
                    <span className="col-span-4 font-mono text-slate-500">CT-104195</span>
                    <span className="col-span-5 truncate text-slate-700">Broken streetlight</span>
                    <span className="col-span-3 text-amber-700">{t('status_in_progress')}</span>
                  </div>
                  <div className="px-2.5 py-2 grid grid-cols-12 items-center">
                    <span className="col-span-4 font-mono text-slate-500">CT-104162</span>
                    <span className="col-span-5 truncate text-slate-700">Blocked drain</span>
                    <span className="col-span-3 text-emerald-700">{t('status_resolved')}</span>
                  </div>
                </div>
              </div>

              {/* Assign Panel */}
              <div className="sm:col-span-5 bg-white border border-slate-200 rounded-lg p-2.5 sm:p-3 flex flex-col justify-between gap-2 text-[10px]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#0B1F3A]">
                    <UserCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                    <span>{t('admin_assign_heading')}</span>
                  </div>
                  <div
                    className={`p-1.5 rounded border font-medium transition-all ${
                      phase2 ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0B1F3A]' : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    {phase2 ? 'Eng. K. Perera (Roads Dept)' : 'Select field officer...'}
                  </div>
                </div>

                <div
                  className={`py-1.5 rounded text-center font-bold text-white transition-all ${
                    phase3 ? 'bg-emerald-600 ring-2 ring-amber-300' : 'bg-[#0D9488]'
                  }`}
                >
                  {phase3 ? `${t('admin_assign_btn')} ✓` : t('admin_assign_btn')}
                </div>
              </div>
            </div>
          </div>

          <AnimatedCursor
            leftPct={phase3 ? 78 : phase2 ? 75 : 30}
            topPct={phase3 ? 78 : phase2 ? 50 : 42}
            clicking={phase3 || (progress > 0.25 && progress < 0.35)}
          />
        </div>
      </MiniBrowserFrame>
    );
  }

  /* SCENE 05: OFFICER INSPECTS & SENDS REPLY */
  if (sceneId === 'officer-reply') {
    return (
      <MiniBrowserFrame urlPath="civictrack.lk/officer-dashboard">
        <div className="h-full flex flex-col">
          <MiniTopNav active="officer" />
          <div className="flex-1 p-3 sm:p-4 bg-[#F8FAFC] flex items-center justify-center">
            <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <span className="text-[9px] font-mono text-[#0F766E] font-bold">CT-2026-104218</span>
                  <div className="font-display font-bold text-xs sm:text-sm text-[#0B1F3A] flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                    <span>{t('officer_title')}</span>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[9px] font-bold transition-colors ${
                    phase3
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {phase3 ? t('status_resolved') : t('status_in_progress')}
                </span>
              </div>

              {/* Two-way Replies Thread */}
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <MessageSquare className="w-3 h-3 text-[#0284C7]" />
                  <span>{t('replies_heading')}</span>
                </div>

                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="font-bold text-[#0B1F3A]">{t('role_resident')}: </span>
                  <span className="text-slate-600">Water collects here when it rains.</span>
                </div>

                {phase1 && (
                  <div className="p-2 rounded bg-[#F0FDFA] border border-[#99F6E4]">
                    <span className="font-bold text-[#0F766E]">{t('role_officer')}: </span>
                    <span className="text-slate-700">
                      {phase3
                        ? 'Repair completed & verified on site. Thank you!'
                        : 'Road crew dispatched for morning inspection.'}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 bg-slate-50 text-[10px] text-slate-500 truncate">
                  {phase2 ? 'Status updated to Resolved ✓' : t('replies_ph_official')}
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0284C7] text-white font-bold text-[10px] shrink-0 transition-all ${
                    phase2 ? 'ring-2 ring-amber-300 scale-105' : ''
                  }`}
                >
                  <Send className="w-3 h-3" />
                  {t('replies_send_official')}
                </span>
              </div>
            </div>
          </div>

          <AnimatedCursor
            leftPct={phase3 ? 82 : phase2 ? 78 : 50}
            topPct={phase3 ? 28 : 76}
            clicking={phase2 || phase3}
          />
        </div>
      </MiniBrowserFrame>
    );
  }

  /* SCENE 06: PUBLIC TRACK PAGE — 3-STEP RESOLVED TIMELINE */
  return (
    <MiniBrowserFrame urlPath="civictrack.lk/track?ref=CT-2026-104218">
      <div className="h-full flex flex-col">
        <MiniTopNav active="track" highlightTrack />
        <div className="flex-1 p-3 sm:p-4 bg-[#F8FAFC] flex flex-col justify-center gap-3">
          {/* Mini Search Bar */}
          <div className="max-w-md mx-auto w-full bg-white border border-slate-200 rounded-lg p-1.5 flex items-center gap-2 shadow-sm">
            <FileSearch className="w-3.5 h-3.5 text-[#0F766E] ml-1 shrink-0" />
            <span className="flex-1 font-mono text-[10px] sm:text-xs font-bold text-[#0B1F3A]">
              CT-2026-104218
            </span>
            <span className="px-2.5 py-1 rounded bg-[#0284C7] text-white text-[9px] sm:text-[10px] font-bold">
              {t('quick_track_btn')}
            </span>
          </div>

          {/* Live 3-Step Progress Card */}
          <div className="max-w-xl mx-auto w-full bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-sm space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center space-y-1">
                <div className="h-1.5 rounded-full bg-blue-600" />
                <div className="text-[9px] sm:text-[11px] font-bold text-blue-700">
                  {t('status_submitted')}
                </div>
              </div>
              <div className="text-center space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors duration-500 ${
                    phase1 ? 'bg-amber-500' : 'bg-slate-200'
                  }`}
                />
                <div
                  className={`text-[9px] sm:text-[11px] font-bold ${
                    phase1 ? 'text-amber-700' : 'text-slate-400'
                  }`}
                >
                  {t('status_in_progress')}
                </div>
              </div>
              <div className="text-center space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors duration-500 ${
                    phase2 ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />
                <div
                  className={`text-[9px] sm:text-[11px] font-bold ${
                    phase2 ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {t('status_resolved')}
                </div>
              </div>
            </div>

            {phase2 && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[10px] sm:text-xs text-emerald-900">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('track_step_resolved_sub')}</span>
                </div>
                <span className="font-mono text-[9px] text-emerald-700 tabular-nums shrink-0">
                  CT-2026-104218
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </MiniBrowserFrame>
  );
}

export function CivicTrackVideoPlayer() {
  const { t } = useI18n();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneElapsedMs, setSceneElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
      }
    };
  }, [localVideoUrl]);

  useEffect(() => {
    if (!isPlaying || localVideoUrl) return;
    const tickMs = 100;
    const timer = window.setInterval(() => {
      setSceneElapsedMs((prev) => {
        const next = prev + tickMs;
        if (next >= SCENE_DURATION_MS) {
          if (sceneIndex < SCENES.length - 1) {
            setSceneIndex((idx) => idx + 1);
            return 0;
          }
          setIsPlaying(false);
          setHasEnded(true);
          return SCENE_DURATION_MS;
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, sceneIndex, localVideoUrl]);

  function handleTogglePlay() {
    if (hasEnded) {
      setSceneIndex(0);
      setSceneElapsedMs(0);
      setHasEnded(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  }

  function handleJumpToScene(idx: number) {
    setSceneIndex(idx);
    setSceneElapsedMs(0);
    setHasEnded(false);
  }

  function handlePrev() {
    handleJumpToScene(sceneIndex > 0 ? sceneIndex - 1 : SCENES.length - 1);
  }

  function handleNext() {
    handleJumpToScene(sceneIndex < SCENES.length - 1 ? sceneIndex + 1 : 0);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
    }
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    setLocalVideoName(file.name);
    setIsPlaying(false);
    e.target.value = '';
  }

  function handleClearLocalVideo() {
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
    }
    setLocalVideoUrl(null);
    setLocalVideoName('');
  }

  const activeScene = SCENES[sceneIndex];
  const sceneProgress = isPlaying || hasEnded || sceneElapsedMs > 0
    ? Math.min(1, sceneElapsedMs / SCENE_DURATION_MS)
    : 0.25;
  const totalElapsedSec = (sceneIndex * SCENE_DURATION_MS + sceneElapsedMs) / 1000;
  const scenePct = Math.min(100, (sceneElapsedMs / SCENE_DURATION_MS) * 100);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl overflow-hidden bg-[#071526] border border-slate-800 shadow-2xl">
        {/* Top Chrome Strip */}
        <div className="px-4 sm:px-6 py-3 bg-[#0B1F3A] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-mono tabular-nums min-w-0">
            <span className="text-amber-300 font-semibold">
              {localVideoUrl ? localVideoName : `${activeScene.num} / 0${SCENES.length}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {localVideoUrl ? t('about_video_local_note') : t(activeScene.titleKey)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={handleFileChange}
              className="hidden"
            />
            {localVideoUrl ? (
              <button
                type="button"
                onClick={handleClearLocalVideo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                {t('about_video_back_to_guide')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {t('about_video_upload_own')}
              </button>
            )}
          </div>
        </div>

        {/* Main 16:9 Stage */}
        {localVideoUrl ? (
          <div className="relative aspect-video bg-black">
            <video
              src={localVideoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="relative bg-gradient-to-br from-[#071526] via-[#0E243F] to-[#0F4C5C] select-none">
            {/* Actual Animated Website Screen Mockup */}
            <div className="p-3 sm:p-6 aspect-video flex items-center justify-center relative">
              <SceneScreen sceneId={activeScene.id} progress={sceneProgress} />

              {/* Center Play Overlay when stopped */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={hasEnded ? t('about_video_replay') : t('about_video_play')}
                  className="absolute inset-0 z-40 flex items-center justify-center bg-[#071526]/25 hover:bg-[#071526]/15 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#071526] font-display font-extrabold text-sm sm:text-base shadow-2xl transition-transform duration-200 group-hover:scale-105">
                    {hasEnded ? (
                      <RotateCcw className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                    )}
                    <span>{hasEnded ? t('about_video_replay') : t('about_video_play')}</span>
                  </span>
                </button>
              )}
            </div>

            {/* Clean Subtitle / Caption Band below screen */}
            <div className="px-4 sm:px-6 pb-4 pt-1 border-t border-white/10 bg-[#071526]/65">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums shrink-0">
                  {activeScene.num}. {t(activeScene.titleKey)}
                </span>
                <span className="hidden sm:inline text-slate-500" aria-hidden="true">
                  —
                </span>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {t(activeScene.captionKey)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Controls & Chapter Timeline */}
        {!localVideoUrl && (
          <div className="px-4 sm:px-6 py-3.5 bg-[#0B1F3A] border-t border-white/10 space-y-2.5">
            <div className="grid grid-cols-6 gap-1.5">
              {SCENES.map((s, idx) => {
                const fillPct = idx < sceneIndex ? 100 : idx === sceneIndex ? scenePct : 0;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleJumpToScene(idx)}
                    aria-label={`${s.num}. ${t(s.titleKey)}`}
                    className="group py-1 focus:outline-none"
                  >
                    <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden group-hover:bg-white/25 transition-colors">
                      <div
                        className="h-full bg-gradient-to-r from-[#F59E0B] to-[#14B8A6] transition-all duration-100"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>{t('about_video_pause')}</span>
                    </>
                  ) : hasEnded ? (
                    <>
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>{t('about_video_replay')}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>{t('about_video_play')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={t('about_video_prev')}
                  className="p-2 text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={t('about_video_next')}
                  className="p-2 text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <span className="ml-2 text-xs font-mono text-slate-300 tabular-nums">
                  {formatClock(totalElapsedSec)} / {formatClock(TOTAL_SECONDS)}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-1">
                {SCENES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleJumpToScene(idx)}
                    className={`px-2 py-1 text-xs font-mono rounded transition-colors tabular-nums ${
                      idx === sceneIndex
                        ? 'bg-teal-500/25 text-teal-200 font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {s.num}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
