import React, { useState } from 'react';
import { CheckCircle2, Copy, Upload, X } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import {
  DISTRICTS,
  type AppPage,
  type CategoryItem,
  type SafeUser,
} from '../types.ts';
import { getDashboardPage } from '../components/ui.tsx';
import { useI18n } from '../lib/i18n.tsx';

export function ReportIssuePage({
  user,
  categories,
  onNavigate,
  onTrackReference,
  onReportCreated,
}: {
  user: SafeUser | null;
  categories: CategoryItem[];
  onNavigate: (page: AppPage) => void;
  onTrackReference: (ref: string) => void;
  onReportCreated: () => void;
}) {
  const { t, translateCategoryName, translateDistrict } = useI18n();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string>(
    categories[0] ? String(categories[0].id) : '',
  );
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdRef, setCreatedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            {t('report_signin_title')}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t('report_signin_desc')}</p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md transition-colors"
            >
              {t('nav_sign_in')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              {t('footer_create_account')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Photograph must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoData(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const selectedCategoryId = categoryId || (categories[0] ? String(categories[0].id) : '');
    if (!selectedCategoryId) {
      setError('Please select an issue category.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        message: string;
        report: { referenceNo: string };
      }>('/api/reports', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          title,
          description,
          categoryId: Number(selectedCategoryId),
          location,
          district,
          photoData,
          photoName,
        }),
      });
      setCreatedRef(res.report.referenceNo);
      onReportCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  }

  if (createdRef) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              {t('report_success_title')}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Your report has been logged with status <strong>{t('status_submitted')}</strong>.
              Save your unique reference number below to track progress.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 flex items-center justify-center gap-3">
            <span className="font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
              {createdRef}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(createdRef);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0F766E] bg-white border border-slate-200 rounded hover:bg-slate-50"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              {copied ? t('report_copied') : t('report_copy')}
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTrackReference(createdRef)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md transition-colors"
            >
              {t('report_track_this')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(getDashboardPage(user))}
              className="px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              {t('report_go_dashboard')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-8">
        <p className="text-sm font-medium text-[#0F766E]">{t('report_kicker')}</p>
        <h1 className="font-display text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-1">
          {t('report_title')}
        </h1>
        <p className="text-slate-600 mt-2 text-sm">
          {t('report_submitting_as')} <strong>{user.fullName}</strong> ({user.email}).
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        {error && (
          <div className="mb-5 p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="report-title" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
              {t('report_issue_title')}
            </label>
            <input
              id="report-title"
              type="text"
              required
              minLength={5}
              maxLength={180}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Broken streetlight outside Central Primary School"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="report-category" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                {t('report_category')}
              </label>
              <select
                id="report-category"
                value={categoryId || (categories[0] ? String(categories[0].id) : '')}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {translateCategoryName(cat.slug, cat.name)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-district" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                {t('report_district')}
              </label>
              <select
                id="report-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {translateDistrict(d)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="report-location" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
              {t('report_location')}
            </label>
            <input
              id="report-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Street name, pole number, or nearby building"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <div>
            <label htmlFor="report-description" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
              {t('report_description')}
            </label>
            <textarea
              id="report-description"
              rows={5}
              required
              minLength={15}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue clearly, how long it has been present, and any safety concerns..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
              {t('report_photo_label')}
            </label>
            {photoData ? (
              <div className="relative inline-block border border-slate-200 rounded-md p-2 bg-slate-50">
                <img
                  src={photoData}
                  alt="Preview of uploaded issue photograph"
                  className="max-h-48 rounded object-contain"
                />
                <div className="mt-2 flex items-center justify-between gap-4 text-xs text-slate-600">
                  <span className="truncate max-w-[240px]">{photoName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoData(null);
                      setPhotoName('');
                    }}
                    className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-medium"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-[#0D9488] rounded-md p-6 cursor-pointer bg-slate-50 transition-colors">
                <Upload className="w-5 h-5 text-slate-500 mb-2" aria-hidden="true" />
                <span className="text-sm font-medium text-[#0B1F3A]">
                  {t('report_choose_image')}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Validated on server before saving
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 rounded-md transition-colors"
            >
              {submitting ? t('report_submitting') : t('report_submit_btn')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(getDashboardPage(user))}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              {t('report_cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
