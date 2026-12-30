import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, Search, X } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useI18n } from '../lib/i18n.tsx';
import {
  formatDate,
  formatDateTime,
  type CategoryItem,
  type ReportDetail,
  type ReportStatus,
  type ReportSummary,
  type SafeUser,
} from '../types.ts';
import { StatusBadge } from '../components/ui.tsx';
import { ReportReplyThread } from '../components/ReportReplyThread.tsx';

export function OfficerDashboard({
  user,
  categories,
  onLogout,
}: {
  user: SafeUser;
  categories: CategoryItem[];
  onLogout: () => void;
}) {
  const { t, translateCategoryName, translateDistrict } = useI18n();
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedReport, setSelectedReport] = useState<ReportDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [nextStatus, setNextStatus] = useState<ReportStatus>('In Progress');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (categoryFilter) params.set('categoryId', categoryFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiRequest<{ reports: ReportSummary[] }>(
        `/api/officer/reports?${params.toString()}`,
        { requireAuth: true },
      );
      setReports(res.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assigned reports.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  async function openDetail(reportId: number) {
    setDetailLoading(true);
    setFeedback('');
    try {
      const res = await apiRequest<{ report: ReportDetail }>(`/api/reports/${reportId}`, {
        requireAuth: true,
      });
      setSelectedReport(res.report);
      setNextStatus(res.report.status);
      setRemarks(res.report.officerRemarks || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open report detail.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReport) return;
    setSaving(true);
    setFeedback('');
    try {
      await apiRequest(`/api/officer/reports/${selectedReport.id}`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ status: nextStatus, remarks }),
      });
      setFeedback('Status and remarks saved.');
      await openDetail(selectedReport.id);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update report.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-sm font-medium text-[#0F766E]">
            {t('officer_kicker')} {user.department ? `· ${user.department}` : ''}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            {t('officer_title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('dash_signed_in_as')} {user.fullName} ({user.email})
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          {t('dash_sign_out')}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('officer_search_ph')}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label={t('dash_col_status')}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="">{t('dash_all_statuses')}</option>
          <option value="Submitted">{t('status_submitted')}</option>
          <option value="In Progress">{t('status_in_progress')}</option>
          <option value="Resolved">{t('status_resolved')}</option>
          <option value="Rejected">{t('status_rejected')}</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label={t('dash_col_category')}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="">{t('dash_all_categories')}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {translateCategoryName(cat.slug, cat.name)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{t('officer_queue')}</h2>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {reports.length} {t('officer_assigned_count')}
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-slate-100 rounded" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-600">{t('officer_empty')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">{t('dash_col_ref')}</th>
                  <th className="py-3 px-4">{t('dash_col_title')}</th>
                  <th className="py-3 px-4">{t('dash_col_category')}</th>
                  <th className="py-3 px-4">{t('dash_col_location')}</th>
                  <th className="py-3 px-4">{t('dash_col_updated')}</th>
                  <th className="py-3 px-4">{t('dash_col_status')}</th>
                  <th className="py-3 px-4 text-right">{t('dash_col_action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-[#0F766E] whitespace-nowrap">
                      {r.referenceNo}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0B1F3A] max-w-xs truncate">
                      {r.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {translateCategoryName(r.categorySlug, r.categoryName)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-[200px] truncate">{r.location}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatDate(r.updatedAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void openDetail(r.id)}
                        className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                      >
                        {t('officer_manage_case')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Case Management Modal */}
      {(selectedReport || detailLoading) && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <div className="font-mono text-xs text-[#0F766E] font-semibold">
                  {selectedReport?.referenceNo || t('dash_loading')}
                </div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {selectedReport?.title || t('dash_loading')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label={t('dash_close')}
                className="p-2 rounded hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedReport && (
              <div className="p-6 space-y-6">
                <div className="text-sm text-slate-600 space-y-1">
                  <div>
                    <strong className="text-[#0B1F3A]">{t('dash_col_location')}:</strong> {selectedReport.location},{' '}
                    {translateDistrict(selectedReport.district)}
                  </div>
                  <div>
                    <strong className="text-[#0B1F3A]">{t('dash_col_category')}:</strong>{' '}
                    {translateCategoryName(selectedReport.categorySlug, selectedReport.categoryName)}
                  </div>
                  <p className="pt-2 text-slate-700 leading-relaxed">{selectedReport.description}</p>
                </div>

                {selectedReport.photoData && (
                  <img
                    src={selectedReport.photoData}
                    alt={selectedReport.title}
                    className="rounded-md border border-slate-200 max-h-64 w-auto object-contain bg-slate-50"
                  />
                )}

                {feedback && (
                  <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                    {feedback}
                  </div>
                )}

                <form onSubmit={handleUpdate} className="space-y-4 border-t border-slate-200 pt-5">
                  <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                    {t('officer_update_heading')}
                  </h3>
                  <div>
                    <label htmlFor="officer-status" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                      {t('officer_issue_status')}
                    </label>
                    <select
                      id="officer-status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value as ReportStatus)}
                      className="w-full sm:w-64 px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Submitted">{t('status_submitted')}</option>
                      <option value="In Progress">{t('status_in_progress')}</option>
                      <option value="Resolved">{t('status_resolved')}</option>
                      <option value="Rejected">{t('status_rejected')}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="officer-remarks" className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                      {t('officer_remarks_label')}
                    </label>
                    <textarea
                      id="officer-remarks"
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder={t('officer_remarks_ph')}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {saving ? t('officer_saving') : t('officer_save_update')}
                  </button>
                </form>

                <div className="border-t border-slate-200 pt-5">
                  <ReportReplyThread
                    reportId={selectedReport.id}
                    replies={selectedReport.replies ?? []}
                    currentUserRole={user.role}
                    onReplySent={() => {
                      void openDetail(selectedReport.id);
                      void loadReports();
                    }}
                  />
                </div>

                <div className="border-t border-slate-200 pt-5">
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">{t('dash_status_history')}</h3>
                  <ul className="space-y-3 text-sm">
                    {selectedReport.history.map((h) => (
                      <li key={h.id} className="flex flex-col gap-1 border-b border-slate-100 pb-3 last:border-b-0">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={h.status} />
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            {formatDateTime(h.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-700">{h.remarks}</p>
                        <span className="text-xs text-slate-500">{t('dash_by')} {h.changedByName}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
