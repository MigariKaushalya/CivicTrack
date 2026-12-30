import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  MapPin,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import {
  CATEGORY_IMAGES,
  formatDate,
  formatDateTime,
  HERO_IMAGE,
  type ReportDetail,
  type ReportStatus,
} from '../types.ts';
import { CivicImage, StatusBadge } from '../components/ui.tsx';
import { ReportReplyThread } from '../components/ReportReplyThread.tsx';
import { useI18n } from '../lib/i18n.tsx';

const TRACK_BANNER_IMAGE = '/src/assets/images/sl_track_banner_1798531013865.jpg';

const SAMPLE_CASES: {
  ref: string;
  title: string;
  category: string;
  slug: string;
  image: string;
  gradient: string;
  fade: string;
}[] = [
  {
    ref: 'CT-2026-104218',
    title: 'Road Repair & Surface Check',
    category: 'Road Damage & Potholes',
    slug: 'road-damage-potholes',
    image: '/src/assets/images/sl_track_sample_road_1798531014734.jpg',
    gradient: 'bg-gradient-to-br from-[#0B1F3A] via-[#1E3A5F] to-[#B45309]',
    fade: 'from-[#0B1F3A] via-[#0B1F3A]/40 to-transparent',
  },
  {
    ref: 'CT-2026-104195',
    title: 'Streetlight Dusk Inspection',
    category: 'Damaged Streetlights',
    slug: 'damaged-streetlights',
    image: '/src/assets/images/sl_track_sample_light_1798531014940.jpg',
    gradient: 'bg-gradient-to-br from-[#0C4A6E] via-[#0284C7] to-[#0E7490]',
    fade: 'from-[#0C4A6E] via-[#0C4A6E]/40 to-transparent',
  },
  {
    ref: 'CT-2026-104162',
    title: 'Sanitation & Waste Collection',
    category: 'Garbage Collection',
    slug: 'garbage-collection',
    image: '/src/assets/images/sl_track_sample_waste_1798531015650.jpg',
    gradient: 'bg-gradient-to-br from-[#065F46] via-[#047857] to-[#0F766E]',
    fade: 'from-[#065F46] via-[#065F46]/40 to-transparent',
  },
];

function StatusProgressBar({ status }: { status: ReportStatus }) {
  const { t } = useI18n();
  if (status === 'Rejected') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
        <XCircle className="w-5 h-5 shrink-0 text-red-600" aria-hidden="true" />
        <div>
          <span className="font-semibold">{t('track_rejected_prefix')} </span>
          <span>{t('track_rejected_desc')}</span>
        </div>
      </div>
    );
  }

  const activeStep = status === 'Resolved' ? 3 : status === 'In Progress' ? 2 : 1;
  const steps = [
    { step: 1, label: t('status_submitted'), sub: t('track_step_submitted_sub'), icon: FileText },
    { step: 2, label: t('status_in_progress'), sub: t('track_step_progress_sub'), icon: ClipboardCheck },
    { step: 3, label: t('status_resolved'), sub: t('track_step_resolved_sub'), icon: CheckCircle2 },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {steps.map(({ step, label, sub, icon: Icon }) => {
        const completed = activeStep >= step;
        const current = activeStep === step;
        return (
          <div
            key={step}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors ${
              current
                ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0B1F3A] shadow-sm'
                : completed
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
          >
            <span
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                current
                  ? 'bg-[#0F766E] text-white'
                  : completed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight">{label}</div>
              <div className="text-xs opacity-80 truncate">{sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TrackPage({
  initialRef,
  onClearInitialRef,
}: {
  initialRef: string;
  onClearInitialRef: () => void;
}) {
  const { t, translateCategoryName, translateDistrict } = useI18n();
  const [query, setQuery] = useState(initialRef || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<ReportDetail | null>(null);

  async function lookup(refToFind: string) {
    const cleaned = refToFind.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a report reference number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<{ report: ReportDetail }>(
        `/api/reports/track/${encodeURIComponent(cleaned)}`,
      );
      setReport(data.report);
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : 'Report not found.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRef) {
      setQuery(initialRef);
      void lookup(initialRef);
      onClearInitialRef();
    }
  }, [initialRef, onClearInitialRef]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void lookup(query);
  }

  return (
    <div className="bg-[#F4F7FA] pb-20">
      {/* 1. Photographic Hero Header */}
      <section className="relative overflow-hidden bg-[#071526] text-white">
        <CivicImage
          src={TRACK_BANNER_IMAGE}
          alt="Colombo municipal operations center monitoring live city service reports on large map displays"
          fallbackTitle="Public Case Tracking"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071526]/78 via-[#0B2340]/64 to-[#0F766E]/58"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-16 sm:pb-28 text-center">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_12px_rgba(7,21,38,0.5)]">
            {t('track_title')}
          </h1>
          <p className="text-slate-100/95 mt-3 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            {t('track_subtitle')}
          </p>
        </div>
      </section>

      {/* 2. Floating Search Console */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 space-y-10">
        <div className="civic-glass-bridge rounded-2xl p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., CT-2026-104218"
                aria-label="Report reference number"
                className="w-full pl-11 pr-4 py-3 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold text-white bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0369A1] disabled:opacity-60 rounded-lg shadow-[0_3px_0_#075985] active:translate-y-[1px] transition-all whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              {loading ? t('track_searching') : t('track_button')}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
            <span className="font-medium text-slate-500">{t('track_quick_label')}</span>
            {SAMPLE_CASES.map((sample) => (
              <button
                key={sample.ref}
                type="button"
                onClick={() => {
                  setQuery(sample.ref);
                  void lookup(sample.ref);
                }}
                className="font-mono font-semibold text-[#0F766E] hover:text-[#0B1F3A] underline underline-offset-2"
              >
                {sample.ref}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm shadow-sm">
            {error}
          </div>
        )}

        {/* 3. Report Tracking Result */}
        {report && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
            {/* Photographic Case Header */}
            <div className="relative h-60 sm:h-72 overflow-hidden bg-[#0B1F3A]">
              <CivicImage
                src={report.photoData || CATEGORY_IMAGES[report.categorySlug] || HERO_IMAGE}
                alt={report.title}
                fallbackTitle={report.categoryName}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#071526]/92 via-[#071526]/48 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <span className="font-mono text-xs sm:text-sm font-bold text-[#99F6E4] tabular-nums">
                    {report.referenceNo} ·{' '}
                    {translateCategoryName(report.categorySlug, report.categoryName)}
                  </span>
                  <StatusBadge status={report.status} />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  {report.title}
                </h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
                    {report.location}, {translateDistrict(report.district)}
                  </span>
                  <span aria-hidden="true" className="text-white/35">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                    {t('track_submitted_on')} {formatDate(report.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-8">
              {/* Visual Step Progress */}
              <StatusProgressBar status={report.status} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-2">
                      {t('track_issue_desc')}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {report.description}
                    </p>
                  </div>

                  {report.photoData && (
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-2">
                        {t('track_evidence_photo')}
                      </h3>
                      <img
                        src={report.photoData}
                        alt={`Uploaded evidence for ${report.title}`}
                        className="rounded-xl border border-slate-200 max-h-80 w-full object-contain bg-slate-50 p-1"
                      />
                    </div>
                  )}

                  <div className="p-5 rounded-xl bg-gradient-to-br from-[#F0FDFA] to-[#ECFEFF] border border-[#99F6E4] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                        {t('track_officer_remarks')}
                      </h3>
                      {report.assignedOfficer && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          {report.assignedOfficer.officerName}
                          {report.assignedOfficer.department
                            ? ` (${report.assignedOfficer.department})`
                            : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {report.officerRemarks ? report.officerRemarks : t('track_no_remarks')}
                    </p>
                  </div>

                  <div className="border-t border-slate-200 pt-6">
                    <ReportReplyThread replies={report.replies ?? []} readOnly />
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6">
                    <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-5">
                      {t('track_history_title')}
                    </h3>
                    <ol className="relative space-y-5 border-l-2 border-[#0D9488]/30 pl-5 ml-1.5">
                      {report.history.map((entry) => (
                        <li key={entry.id} className="relative">
                          <span className="w-3 h-3 rounded-full bg-[#0D9488] ring-4 ring-slate-50 absolute -left-[27px] top-1" />
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <StatusBadge status={entry.status} />
                            <span className="text-xs text-slate-500 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              {formatDateTime(entry.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed mt-1.5">
                            {entry.remarks || 'Status updated.'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {t('track_updated_by')} {entry.changedByName}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. Visual Sample Cases (Sri Lankan Photography) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">
              {report ? t('track_sample_heading_more') : t('track_sample_heading_empty')}
            </h2>
            <span className="text-xs text-slate-500">{t('track_sample_hint')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
            {SAMPLE_CASES.map((sample) => (
              <button
                key={sample.ref}
                type="button"
                onClick={() => {
                  setQuery(sample.ref);
                  void lookup(sample.ref);
                }}
                className={`civic-card-3d group text-center rounded-2xl overflow-hidden ${sample.gradient} border border-white/20 text-white p-6 flex flex-col items-center justify-between shadow-lg`}
              >
                <div className="flex flex-col items-center w-full">
                  <div className="relative mb-5">
                    <div
                      className="absolute -inset-2 rounded-full bg-white/20 blur-lg pointer-events-none"
                      aria-hidden="true"
                    />
                    <div className="relative rounded-full p-1.5 bg-gradient-to-tr from-[#FBBF24] via-white/80 to-[#2DD4BF] shadow-[0_12px_28px_rgba(6,21,38,0.45)]">
                      <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden bg-[#071526] ring-2 ring-[#071526]/40">
                        <CivicImage
                          src={sample.image}
                          alt={translateCategoryName(sample.slug, sample.category)}
                          fallbackTitle={translateCategoryName(sample.slug, sample.category)}
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-bold text-[#FDE68A] tabular-nums mb-1.5">
                    {sample.ref}
                  </span>
                  <div className="text-xs text-white/80 font-medium">
                    {translateCategoryName(sample.slug, sample.category)}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mt-1.5 group-hover:text-[#FDE68A] transition-colors leading-snug">
                    {sample.title}
                  </h3>
                </div>

                <div className="w-full mt-5 pt-3.5 border-t border-white/20 flex items-center justify-center gap-2 text-xs font-semibold text-white/95">
                  <span>{t('track_load_timeline')}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
