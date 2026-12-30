import React, { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, LogOut, Plus, Search, X } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useI18n } from '../lib/i18n.tsx';
import {
  formatDate,
  formatDateTime,
  type CategoryItem,
  type ContactMessageItem,
  type PublicStats,
  type ReportDetail,
  type ReportStatus,
  type ReportSummary,
  type SafeUser,
  type UserRole,
} from '../types.ts';
import { StatusBadge } from '../components/ui.tsx';
import { ReportReplyThread } from '../components/ReportReplyThread.tsx';

type AdminTab = 'overview' | 'reports' | 'users' | 'categories' | 'messages';

export function AdminDashboard({
  user,
  onLogout,
  onDataChanged,
}: {
  user: SafeUser;
  onLogout: () => void;
  onDataChanged: () => void;
}) {
  const { t, translateCategoryName, translateCategoryDesc, translateDistrict } = useI18n();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [breakdown, setBreakdown] = useState<CategoryItem[]>([]);
  const [allUsers, setAllUsers] = useState<SafeUser[]>([]);
  const [officers, setOfficers] = useState<SafeUser[]>([]);
  const [allCategories, setAllCategories] = useState<CategoryItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [reports, setReports] = useState<ReportSummary[]>([]);

  // Filters for reports tab
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Modal state
  const [selectedReport, setSelectedReport] = useState<ReportDetail | null>(null);
  const [assignOfficerId, setAssignOfficerId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [editStatus, setEditStatus] = useState<ReportStatus>('Submitted');
  const [editRemarks, setEditRemarks] = useState('');
  const [modalFeedback, setModalFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  // Create officer/user form
  const [newUserFullName, setNewUserFullName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserDept, setNewUserDept] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('officer');
  const [newUserPassword, setNewUserPassword] = useState('');

  // Create category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiRequest<{
        stats: PublicStats;
        breakdown: CategoryItem[];
        users: SafeUser[];
        officers: SafeUser[];
        categories: CategoryItem[];
        messages: ContactMessageItem[];
      }>('/api/admin/overview', { requireAuth: true });
      setStats(res.stats);
      setBreakdown(res.breakdown);
      setAllUsers(res.users);
      setOfficers(res.officers);
      setAllCategories(res.categories);
      setMessages(res.messages);
      if (res.officers[0] && !assignOfficerId) {
        setAssignOfficerId(String(res.officers[0].id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    }
  }, [assignOfficerId]);

  const loadReports = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (categoryFilter) params.set('categoryId', categoryFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const res = await apiRequest<{ reports: ReportSummary[] }>(
        `/api/admin/reports?${params.toString()}`,
        { requireAuth: true },
      );
      setReports(res.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports.');
    }
  }, [search, statusFilter, categoryFilter, dateFrom, dateTo]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  async function openReport(id: number) {
    setModalFeedback('');
    setError('');
    try {
      const res = await apiRequest<{ report: ReportDetail }>(`/api/reports/${id}`, {
        requireAuth: true,
      });
      setSelectedReport(res.report);
      setEditStatus(res.report.status);
      setEditRemarks(res.report.officerRemarks || '');
      setAssignNotes(res.report.activeAssignment?.notes || '');
      setAssignOfficerId(
        res.report.activeAssignment
          ? String(res.report.activeAssignment.officerId)
          : officers[0]
            ? String(officers[0].id)
            : '',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load report details.');
    }
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReport || !assignOfficerId) return;
    setBusy(true);
    setModalFeedback('');
    try {
      await apiRequest(`/api/admin/reports/${selectedReport.id}/assign`, {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({ officerId: Number(assignOfficerId), notes: assignNotes }),
      });
      setModalFeedback('Report assigned to officer.');
      await openReport(selectedReport.id);
      await Promise.all([loadReports(), loadOverview()]);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReport) return;
    setBusy(true);
    setModalFeedback('');
    try {
      await apiRequest(`/api/admin/reports/${selectedReport.id}/status`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ status: editStatus, remarks: editRemarks }),
      });
      setModalFeedback('Report status updated.');
      await openReport(selectedReport.id);
      await Promise.all([loadReports(), loadOverview()]);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRoleChange(targetUserId: number, role: UserRole, department: string) {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/admin/users/${targetUserId}/role`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ role, department }),
      });
      setNotice('User role updated.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update role.');
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          fullName: newUserFullName,
          email: newUserEmail,
          department: newUserDept,
          role: newUserRole,
          password: newUserPassword,
        }),
      });
      setNewUserFullName('');
      setNewUserEmail('');
      setNewUserDept('');
      setNewUserPassword('');
      setNotice('New account created.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({ name: newCatName, description: newCatDesc }),
      });
      setNewCatName('');
      setNewCatDesc('');
      setNotice('Category added.');
      await loadOverview();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add category.');
    }
  }

  async function toggleCategoryActive(cat: CategoryItem) {
    setError('');
    try {
      await apiRequest(`/api/admin/categories/${cat.id}`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      await loadOverview();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update category.');
    }
  }

  async function markRead(id: number) {
    try {
      await apiRequest(`/api/admin/messages/${id}/read`, {
        method: 'PATCH',
        requireAuth: true,
      });
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update message.');
    }
  }

  const statusChartData = stats
    ? [
        { name: t('status_submitted'), count: stats.submitted, color: '#1D4ED8' },
        { name: t('status_in_progress'), count: stats.inProgress, color: '#D97706' },
        { name: t('status_resolved'), count: stats.resolved, color: '#059669' },
        { name: t('status_rejected'), count: stats.rejected, color: '#DC2626' },
      ]
    : [];

  const categoryChartData = breakdown.map((c) => ({
    name: translateCategoryName(c.slug, c.name).split('/')[0].trim().slice(0, 16),
    count: c.reportCount ?? 0,
  }));

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-sm font-medium text-[#0F766E]">{t('admin_kicker')}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            {t('admin_title')}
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

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {(
          [
            { id: 'overview', label: t('admin_tab_overview') },
            { id: 'reports', label: `${t('admin_tab_reports')} (${reports.length})` },
            { id: 'users', label: `${t('admin_tab_users')} (${allUsers.length})` },
            { id: 'categories', label: t('admin_tab_categories') },
            {
              id: 'messages',
              label:
                unreadCount > 0
                  ? `${t('admin_tab_messages')} (${unreadCount})`
                  : t('admin_tab_messages'),
            },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('admin_stat_users')}</div>
              <div className="text-2xl font-display font-bold text-[#0B1F3A] tabular-nums mt-1">
                {stats?.totalUsers ?? '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('stat_total')}</div>
              <div className="text-2xl font-display font-bold text-[#0B1F3A] tabular-nums mt-1">
                {stats?.total ?? '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('status_submitted')}</div>
              <div className="text-2xl font-display font-bold text-blue-700 tabular-nums mt-1">
                {stats?.submitted ?? '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('status_in_progress')}</div>
              <div className="text-2xl font-display font-bold text-amber-700 tabular-nums mt-1">
                {stats?.inProgress ?? '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('status_resolved')}</div>
              <div className="text-2xl font-display font-bold text-emerald-700 tabular-nums mt-1">
                {stats?.resolved ?? '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-600">{t('status_rejected')}</div>
              <div className="text-2xl font-display font-bold text-red-700 tabular-nums mt-1">
                {stats?.rejected ?? '—'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-4">
                {t('admin_chart_status')}
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {statusChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h2 className="font-display text-base font-bold text-[#0B1F3A] mb-4">
                {t('admin_chart_category')}
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">{t('admin_recent_reports')}</h2>
              <button
                type="button"
                onClick={() => setTab('reports')}
                className="text-xs font-semibold text-[#0F766E] hover:underline"
              >
                {t('admin_manage_all')}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t('dash_col_ref')}</th>
                    <th className="py-3 px-4">{t('dash_col_short_title')}</th>
                    <th className="py-3 px-4">{t('dash_col_category')}</th>
                    <th className="py-3 px-4">{t('dash_col_assigned_officer')}</th>
                    <th className="py-3 px-4">{t('dash_col_status')}</th>
                    <th className="py-3 px-4 text-right">{t('dash_col_action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.slice(0, 6).map((r) => (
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
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {r.assignedOfficerName || t('dash_unassigned')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void openReport(r.id)}
                          className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                        >
                          {t('admin_open')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('admin_search_ph')}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md"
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
              {allCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {translateCategoryName(cat.slug, cat.name)}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="From date"
                className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="To date"
                className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t('dash_col_ref')}</th>
                    <th className="py-3 px-4">{t('dash_col_short_title')}</th>
                    <th className="py-3 px-4">{t('dash_col_category')}</th>
                    <th className="py-3 px-4">{t('dash_col_district')}</th>
                    <th className="py-3 px-4">{t('dash_col_date')}</th>
                    <th className="py-3 px-4">{t('dash_col_officer')}</th>
                    <th className="py-3 px-4">{t('dash_col_status')}</th>
                    <th className="py-3 px-4 text-right">{t('dash_col_action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-500">
                        {t('admin_no_match')}
                      </td>
                    </tr>
                  ) : (
                    reports.map((r) => (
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
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          {translateDistrict(r.district)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                          {formatDate(r.createdAt)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          {r.assignedOfficerName || t('dash_unassigned')}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void openReport(r.id)}
                            className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                          >
                            {t('admin_details_assign')}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: USERS */}
      {tab === 'users' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateUser}
            className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              {t('admin_create_user')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                placeholder={t('admin_col_fullname')}
                value={newUserFullName}
                onChange={(e) => setNewUserFullName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
              <input
                type="email"
                required
                placeholder={t('contact_email')}
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
              <input
                type="text"
                placeholder={t('admin_col_dept')}
                value={newUserDept}
                onChange={(e) => setNewUserDept(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                <option value="officer">{t('role_officer')}</option>
                <option value="user">{t('role_resident')}</option>
                <option value="admin">{t('role_admin')}</option>
              </select>
              <input
                type="password"
                required
                minLength={8}
                placeholder={t('auth_password')}
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t('admin_add_account')}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t('admin_col_fullname')}</th>
                    <th className="py-3 px-4">{t('admin_col_email')}</th>
                    <th className="py-3 px-4">{t('admin_col_dept')}</th>
                    <th className="py-3 px-4">{t('admin_col_role')}</th>
                    <th className="py-3 px-4">{t('admin_col_joined')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-medium text-[#0B1F3A]">{u.fullName}</td>
                      <td className="py-3 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3 px-4 text-slate-600">{u.department || '—'}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={u.id === user.id}
                          onChange={(e) =>
                            void handleRoleChange(
                              u.id,
                              e.target.value as UserRole,
                              u.department || (e.target.value === 'officer' ? 'Field Operations' : ''),
                            )
                          }
                          aria-label={`Change role for ${u.fullName}`}
                          className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded disabled:opacity-60"
                        >
                          <option value="user">{t('role_resident')}</option>
                          <option value="officer">{t('role_officer')}</option>
                          <option value="admin">{t('role_admin')}</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === 'categories' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCategory}
            className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">{t('admin_add_category')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                minLength={3}
                placeholder={t('dash_col_category')}
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
              <input
                type="text"
                required
                placeholder={t('report_description')}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t('admin_add_category_btn')}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">{t('dash_col_category')}</th>
                  <th className="py-3 px-4">{t('report_description')}</th>
                  <th className="py-3 px-4">{t('dash_col_status')}</th>
                  <th className="py-3 px-4 text-right">{t('dash_col_action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allCategories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-3 px-4 font-semibold text-[#0B1F3A] whitespace-nowrap">
                      {translateCategoryName(cat.slug, cat.name)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {translateCategoryDesc(cat.slug, cat.description)}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                      {cat.isActive ? (
                        <span className="text-emerald-700">{t('admin_active')}</span>
                      ) : (
                        <span className="text-slate-500">{t('admin_hidden')}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void toggleCategoryActive(cat)}
                        className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                      >
                        {cat.isActive ? t('admin_deactivate') : t('admin_activate')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: MESSAGES */}
      {tab === 'messages' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {messages.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">{t('admin_no_messages')}</div>
          ) : (
            <div className="divide-y divide-slate-200">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${m.isRead ? 'bg-white' : 'bg-[#F0FDFA]/50'}`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0B1F3A] text-sm">{m.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.fullName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.email}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatDateTime(m.createdAt)}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed pt-1">{m.message}</p>
                  </div>
                  {!m.isRead && (
                    <button
                      type="button"
                      onClick={() => void markRead(m.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F766E] bg-white border border-slate-200 hover:bg-slate-50 rounded whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('admin_mark_read')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Report Detail / Assignment Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <div className="font-mono text-xs text-[#0F766E] font-semibold">
                  {selectedReport.referenceNo}
                </div>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {selectedReport.title}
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

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 bg-slate-50 p-4 rounded-md border border-slate-200">
                <div><strong>{t('dash_col_category')}:</strong> {translateCategoryName(selectedReport.categorySlug, selectedReport.categoryName)}</div>
                <div><strong>{t('dash_col_status')}:</strong> <StatusBadge status={selectedReport.status} /></div>
                <div><strong>{t('dash_col_location')}:</strong> {selectedReport.location}</div>
                <div><strong>{t('dash_col_district')}:</strong> {translateDistrict(selectedReport.district)}</div>
                <div><strong>{t('admin_reporter')}:</strong> {selectedReport.reporterName || t('admin_public_record')}</div>
                <div><strong>{t('dash_col_submitted')}:</strong> {formatDateTime(selectedReport.createdAt)}</div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{selectedReport.description}</p>

              {selectedReport.photoData && (
                <img
                  src={selectedReport.photoData}
                  alt={selectedReport.title}
                  className="rounded-md border border-slate-200 max-h-60 object-contain bg-slate-50"
                />
              )}

              {modalFeedback && (
                <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                  {modalFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-5">
                <form onSubmit={handleAssign} className="space-y-3">
                  <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                    {t('admin_assign_heading')}
                  </h3>
                  <select
                    value={assignOfficerId}
                    onChange={(e) => setAssignOfficerId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    {officers.length === 0 && <option value="">{t('admin_no_officers')}</option>}
                    {officers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.fullName} ({o.department || o.role})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={assignNotes}
                    onChange={(e) => setAssignNotes(e.target.value)}
                    placeholder={t('admin_dispatch_notes')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                  <button
                    type="submit"
                    disabled={busy || officers.length === 0}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-md"
                  >
                    {t('admin_assign_btn')}
                  </button>
                </form>

                <form onSubmit={handleStatusUpdate} className="space-y-3">
                  <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                    {t('officer_update_heading')}
                  </h3>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ReportStatus)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option value="Submitted">{t('status_submitted')}</option>
                    <option value="In Progress">{t('status_in_progress')}</option>
                    <option value="Resolved">{t('status_resolved')}</option>
                    <option value="Rejected">{t('status_rejected')}</option>
                  </select>
                  <input
                    type="text"
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    placeholder={t('admin_official_remarks_ph')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {t('admin_save_status')}
                  </button>
                </form>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <ReportReplyThread
                  reportId={selectedReport.id}
                  replies={selectedReport.replies ?? []}
                  currentUserRole="admin"
                  onReplySent={() => {
                    void openReport(selectedReport.id);
                    void loadReports();
                  }}
                />
              </div>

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
          </div>
        </div>
      )}
    </div>
  );
}
