import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';
import { formatDateTime, type ReportReplyItem, type UserRole } from '../types.ts';

function getRoleBadgeMeta(role: UserRole): { key: MessageKey; className: string } {
  if (role === 'admin') {
    return { key: 'role_admin', className: 'text-[#0B1F3A] bg-amber-100 border-amber-300' };
  }
  if (role === 'officer') {
    return { key: 'role_officer', className: 'text-[#0F766E] bg-[#F0FDFA] border-[#99F6E4]' };
  }
  return { key: 'role_resident', className: 'text-slate-700 bg-slate-100 border-slate-200' };
}

export function ReportReplyThread({
  reportId,
  replies,
  currentUserRole,
  readOnly = false,
  onReplySent,
}: {
  reportId?: number;
  replies: ReportReplyItem[];
  currentUserRole?: UserRole;
  readOnly?: boolean;
  onReplySent?: () => void;
}) {
  const { t } = useI18n();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!reportId || message.trim().length < 2) {
      setError('Please write a brief reply message.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await apiRequest(`/api/reports/${reportId}/replies`, {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({ message: message.trim() }),
      });
      setMessage('');
      onReplySent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reply.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-[#0B1F3A] inline-flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
          <span>{t('replies_heading')} ({replies.length})</span>
        </h3>
      </div>

      {replies.length === 0 ? (
        <div className="p-4 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-500">
          {readOnly ? t('replies_empty_readonly') : t('replies_empty_interactive')}
        </div>
      ) : (
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {replies.map((reply) => {
            const isOfficial = reply.senderRole === 'admin' || reply.senderRole === 'officer';
            const roleMeta = getRoleBadgeMeta(reply.senderRole);
            return (
              <div
                key={reply.id}
                className={`p-3.5 rounded-lg border text-sm ${
                  isOfficial
                    ? 'bg-[#F0FDFA] border-[#CCFBF1]'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#0B1F3A]">{reply.senderName}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${roleMeta.className}`}
                    >
                      {t(roleMeta.key)}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {formatDateTime(reply.createdAt)}
                  </span>
                </div>
                <p className="text-slate-800 leading-relaxed whitespace-pre-line">{reply.message}</p>
              </div>
            );
          })}
        </div>
      )}

      {!readOnly && reportId && (
        <form onSubmit={handleSend} className="space-y-2 pt-1">
          {error && (
            <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              currentUserRole === 'user' ? t('replies_ph_user') : t('replies_ph_official')
            }
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] resize-y"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending || message.trim().length < 2}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-md transition-colors"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              {sending
                ? t('replies_sending')
                : currentUserRole === 'user'
                  ? t('replies_send_followup')
                  : t('replies_send_official')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
