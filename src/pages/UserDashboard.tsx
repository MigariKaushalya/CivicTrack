import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, MessageSquare, Plus, X } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useI18n } from '../lib/i18n.tsx';
import {
  formatDate,
  formatDateTime,
  type AppPage,
  type ReportDetail,
  type ReportSummary,
  type SafeUser,
} from '../types.ts';
import { StatusBadge } from '../components/ui.tsx';
import { ReportReplyThread } from '../components/ReportReplyThread.tsx';

interface UserDashboardStats {
  total: number;
  submitted: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  pending: number;
  unreadReplies?: number;
}

export function UserDashboard({
  user,
  onNavigate,
  onTrackReference,
  onUnreadChanged,
  onLogout,
}: {
  user: SafeUser;
  onNavigate: (page: AppPage) => void;
  onTrackReference: (ref: string) => void;
  onUnreadChanged?: (count: number) => void;
  onLogout: () => void;
}) {
  const { t, translateCategoryName, translateDistrict } = useI18n();
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [stats, setStats] = useState<UserDashboardStats>({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    pending: 0,
    unreadReplies: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedReport, setSelectedReport] = useState<ReportDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ reports: ReportSummary[]; stats: UserDashboardStats }>(
        '/api/user/dashboard',
        { requireAuth: true },
      );
      setReports(res.reports);
      setStats(res.stats);
      onUnreadChanged?.(res.stats.unreadReplies ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your reports.');
    } finally {
      setLoading(false);
    }
  }, [onUnreadChanged]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function openRepliesModal(reportId: number) {
    setDetailLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ report: ReportDetail }>(`/api/reports/${reportId}`, {
        requireAuth: true,
      });
      setSelectedReport(res.report);

      if ((res.report.unreadReplyCount ?? 0) > 0 || (res.report.replies?.some((r) => r.senderRole !== 'user' && !r.isReadByOwner))) {
        await apiRequest(`/api/reports/${reportId}/replies/read`, {
          method: 'PATCH',
          requireAuth: true,
        });
        await loadDashboard();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load report replies.');
    } finally {
      setDetailLoading(false);
    }
  }

  const reportsWithReplies = reports.filter((r) => (r.replyCount ?? 0) > 0);
  const unreadTotal = stats.unreadReplies ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-sm font-medium text-[#0F766E]">{t('user_dash_kicker')}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            {t('dash_welcome')}, {user.fullName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t('user_report_new')}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            {t('dash_sign_out')}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Unread Official Replies Alert */}
      {unreadTotal > 0 && (
        <div className="p-4 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm text-[#0B1F3A]">
              <strong>
                {t('user_unread_prefix')} {unreadTotal}{' '}
                {unreadTotal === 1 ? t('user_unread_mid_one') : t('user_unread_mid_many')}
              </strong>{' '}
              {t('user_unread_suffix')}
            </div>
          </div>
          {reports.find((r) => (r.unreadReplyCount ?? 0) > 0) && (
            <button
              type="button"
              onClick={() =>
                void openRepliesModal(reports.find((r) => (r.unreadReplyCount ?? 0) > 0)!.id)
              }
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md whitespace-nowrap shrink-0"
            >
              {t('user_read_latest')}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-sm text-slate-600">{t('user_stat_total')}</div>
          <div className="text-3xl font-display font-bold text-[#0B1F3A] tabular-nums mt-1">
            {loading ? '—' : stats.total}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-sm text-slate-600">{t('user_stat_pending')}</div>
          <div className="text-3xl font-display font-bold text-blue-700 tabular-nums mt-1">
            {loading ? '—' : stats.submitted}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-sm text-slate-600">{t('status_in_progress')}</div>
          <div className="text-3xl font-display font-bold text-amber-700 tabular-nums mt-1">
            {loading ? '—' : stats.inProgress}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-sm text-slate-600">{t('status_resolved')}</div>
          <div className="text-3xl font-display font-bold text-emerald-700 tabular-nums mt-1">
            {loading ? '—' : stats.resolved}
          </div>
        </div>
      </div>

      {/* Latest Official Replies Inbox */}
      {reportsWithReplies.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t('user_recent_replies')}
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {reportsWithReplies.length} {t('user_active_threads')}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {reportsWithReplies.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  (r.unreadReplyCount ?? 0) > 0 ? 'bg-[#F0FDFA]/70' : 'bg-white'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0F766E]">{r.referenceNo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0B1F3A] truncate">{r.title}</span>
                    {(r.unreadReplyCount ?? 0) > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#F59E0B] text-[#071526] rounded">
                        {r.unreadReplyCount} {t('dash_new_badge')}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 truncate">
                    <strong>{r.latestReplySender}:</strong> {r.latestReplyMessage}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void openRepliesModal(r.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('user_open_replies')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">{t('user_your_reports')}</h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {reports.length} {t('user_records')}
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-slate-100 rounded" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <p className="text-sm text-slate-600">{t('user_empty_reports')}</p>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#071526] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t('user_submit_first')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">{t('dash_col_ref')}</th>
                  <th className="py-3 px-4">{t('dash_col_title')}</th>
                  <th className="py-3 px-4">{t('dash_col_category')}</th>
                  <th className="py-3 px-4">{t('dash_col_submitted')}</th>
                  <th className="py-3 px-4">{t('dash_col_status')}</th>
                  <th className="py-3 px-4">{t('dash_col_replies')}</th>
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
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-xs tabular-nums">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void openRepliesModal(r.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#0B1F3A]"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{r.replyCount ?? 0}</span>
                        {(r.unreadReplyCount ?? 0) > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#F59E0B] text-[#071526] rounded">
                            {r.unreadReplyCount} {t('dash_new_badge')}
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => void openRepliesModal(r.id)}
                        className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                      >
                        {t('user_view_replies')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTrackReference(r.referenceNo)}
                        className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
                      >
                        {t('nav_track')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resident Replies & Status Modal */}
      {(selectedReport || detailLoading) && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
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
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 bg-slate-50 p-3.5 rounded-md border border-slate-200">
                  <span>
                    {translateCategoryName(selectedReport.categorySlug, selectedReport.categoryName)} ·{' '}
                    {translateDistrict(selectedReport.district)}
                  </span>
                  <StatusBadge status={selectedReport.status} />
                </div>

                <ReportReplyThread
                  reportId={selectedReport.id}
                  replies={selectedReport.replies ?? []}
                  currentUserRole="user"
                  onReplySent={() => {
                    void openRepliesModal(selectedReport.id);
                    void loadDashboard();
                  }}
                />

                <div className="border-t border-slate-200 pt-5">
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">{t('dash_status_history')}</h3>
                  <ul className="space-y-2.5 text-sm">
                    {selectedReport.history.map((h) => (
                      <li key={h.id} className="border-b border-slate-100 pb-2.5 last:border-b-0">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={h.status} />
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            {formatDateTime(h.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-700 mt-1">{h.remarks}</p>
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
