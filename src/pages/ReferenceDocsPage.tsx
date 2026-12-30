import React from 'react';
import { Download } from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import {
  PHP_DB_CONFIG_SAMPLE,
  XAMPP_FOLDER_STRUCTURE,
} from '../lib/mysql-reference.ts';

export function ReferenceDocsPage() {
  const { t } = useI18n();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0F766E]">{t('docs_kicker')}</p>
          <h1 className="font-display text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-1">
            {t('docs_title')}
          </h1>
          <p className="text-slate-600 mt-2 text-sm max-w-2xl">{t('docs_subtitle')}</p>
        </div>
        <a
          href="/api/export/civictrack.sql"
          download="civictrack.sql"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {t('docs_download_sql')}
        </a>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          1. Setting up the database in phpMyAdmin
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>Start <strong>Apache</strong> and <strong>MySQL</strong> inside the XAMPP Control Panel.</li>
          <li>Open <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">http://localhost/phpmyadmin</code> in your browser.</li>
          <li>Select <strong>Import</strong>, choose the downloaded <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">civictrack.sql</code> file, and click <strong>Go</strong>.</li>
          <li>Verify the six tables exist: <code className="font-mono text-xs">users</code>, <code className="font-mono text-xs">categories</code>, <code className="font-mono text-xs">reports</code>, <code className="font-mono text-xs">report_assignments</code>, <code className="font-mono text-xs">status_history</code>, and <code className="font-mono text-xs">contact_messages</code>.</li>
        </ol>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            2. Recommended XAMPP Folder Structure
          </h2>
          <pre className="p-4 rounded-md bg-[#0B1F3A] text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
            {XAMPP_FOLDER_STRUCTURE}
          </pre>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            3. Secure PDO Connection Example
          </h2>
          <pre className="p-4 rounded-md bg-[#0B1F3A] text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
            {PHP_DB_CONFIG_SAMPLE}
          </pre>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          4. Creating the first Admin account &amp; testing roles
        </h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>In this live web app, the very first user to register or sign in with Google is automatically assigned the <strong>Admin</strong> role.</li>
          <li>From the <strong>Admin Dashboard → Users</strong> tab, create Officer accounts or promote registered users to Officer with a municipal department name.</li>
          <li>Submit a report as a Resident, sign in as Admin to assign that report to an Officer, then sign in as the Officer to update its status and add field remarks.</li>
          <li>Verify the updated status and audit timeline appear publicly under <strong>Track Your Report</strong> using the unique reference code.</li>
        </ul>
      </section>
    </div>
  );
}
