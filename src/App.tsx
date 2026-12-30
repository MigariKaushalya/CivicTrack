import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, logOutFirebase } from './lib/firebase.ts';
import { apiRequest, hasSessionToken, setSessionToken } from './lib/api.ts';
import type {
  AppPage,
  CategoryItem,
  PublicStats,
  ReportSummary,
  SafeUser,
} from './types.ts';
import { Footer, getDashboardPage, PageBackBar, TopNav } from './components/ui.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { TrackPage } from './pages/TrackPage.tsx';
import { AuthPage } from './pages/AuthPages.tsx';
import { ReportIssuePage } from './pages/ReportIssuePage.tsx';
import { UserDashboard } from './pages/UserDashboard.tsx';
import { OfficerDashboard } from './pages/OfficerDashboard.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { ReferenceDocsPage } from './pages/ReferenceDocsPage.tsx';

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [navState, setNavState] = useState<{
    previousPage: AppPage | null;
    canGoBack: boolean;
    canGoForward: boolean;
  }>({
    previousPage: null,
    canGoBack: false,
    canGoForward: false,
  });
  const historyRef = useRef<{ stack: AppPage[]; index: number }>({
    stack: ['home'],
    index: 0,
  });
  const [user, setUser] = useState<SafeUser | null>(null);
  const [trackRef, setTrackRef] = useState('');

  const [stats, setStats] = useState<PublicStats | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [latestReports, setLatestReports] = useState<ReportSummary[]>([]);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [unreadReplies, setUnreadReplies] = useState(0);

  const syncNavState = useCallback(() => {
    const { stack, index } = historyRef.current;
    const current = stack[index] ?? 'home';
    setPage(current);
    setNavState({
      previousPage: index > 0 ? stack[index - 1] : null,
      canGoBack: index > 0,
      canGoForward: index < stack.length - 1,
    });
  }, []);

  const refreshUnreadReplies = useCallback(async () => {
    try {
      const res = await apiRequest<{ unreadCount: number }>('/api/user/notifications', {
        requireAuth: true,
      });
      setUnreadReplies(res.unreadCount);
    } catch {
      setUnreadReplies(0);
    }
  }, []);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const res = await apiRequest<{
        stats: PublicStats;
        categories: CategoryItem[];
        latestReports: ReportSummary[];
      }>('/api/public/overview');
      setStats(res.stats);
      setCategories(res.categories);
      setLatestReports(res.latestReports);
    } catch {
      // Non-fatal fallback; pages handle empty states cleanly.
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  // Restore Firebase Google session if already signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !hasSessionToken()) {
        try {
          const me = await apiRequest<{ user: SafeUser }>('/api/auth/me', { requireAuth: true });
          setUser(me.user);
          void refreshUnreadReplies();
        } catch {
          setUser(null);
          setUnreadReplies(0);
        }
      } else if (!fbUser && !hasSessionToken()) {
        setUser(null);
        setUnreadReplies(0);
      }
    });
    return () => unsub();
  }, [refreshUnreadReplies]);

  const navigate = useCallback(
    (target: AppPage, options?: { replace?: boolean }) => {
      const { stack, index } = historyRef.current;
      const current = stack[index];
      if (current === target && !options?.replace) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (options?.replace) {
        const nextStack = stack.slice(0, index + 1);
        nextStack[index] = target;
        historyRef.current = { stack: nextStack, index };
        window.history.replaceState({ civicPage: target, civicIndex: index }, '');
      } else {
        const nextStack = [...stack.slice(0, index + 1), target];
        const nextIndex = nextStack.length - 1;
        historyRef.current = { stack: nextStack, index: nextIndex };
        window.history.pushState({ civicPage: target, civicIndex: nextIndex }, '');
      }

      syncNavState();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncNavState],
  );

  const goBack = useCallback(() => {
    const { index } = historyRef.current;
    if (index > 0) {
      historyRef.current = { ...historyRef.current, index: index - 1 };
      syncNavState();
      window.history.replaceState(
        { civicPage: historyRef.current.stack[index - 1], civicIndex: index - 1 },
        '',
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('home');
    }
  }, [navigate, syncNavState]);

  const goForward = useCallback(() => {
    const { stack, index } = historyRef.current;
    if (index < stack.length - 1) {
      const nextIndex = index + 1;
      historyRef.current = { ...historyRef.current, index: nextIndex };
      syncNavState();
      window.history.replaceState(
        { civicPage: stack[nextIndex], civicIndex: nextIndex },
        '',
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [syncNavState]);

  // Keep browser Back/Forward buttons synced with in-app navigation history
  useEffect(() => {
    window.history.replaceState({ civicPage: 'home', civicIndex: 0 }, '');
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { civicPage?: AppPage; civicIndex?: number } | null;
      if (state && typeof state.civicIndex === 'number') {
        const { stack } = historyRef.current;
        const clamped = Math.max(0, Math.min(state.civicIndex, stack.length - 1));
        historyRef.current = { ...historyRef.current, index: clamped };
        syncNavState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncNavState]);

  const handleTrackReference = useCallback(
    (ref: string) => {
      setTrackRef(ref);
      navigate('track');
    },
    [navigate],
  );

  const handleAuthenticated = useCallback(
    (nextUser: SafeUser) => {
      setUser(nextUser);
      void refreshUnreadReplies();
      navigate(getDashboardPage(nextUser), { replace: true });
    },
    [navigate, refreshUnreadReplies],
  );

  const handleLogout = useCallback(async () => {
    setSessionToken(null);
    setUser(null);
    setUnreadReplies(0);
    try {
      await logOutFirebase();
    } catch {
      // Ignore if not using Firebase Auth session
    }
    historyRef.current = { stack: ['home'], index: 0 };
    window.history.replaceState({ civicPage: 'home', civicIndex: 0 }, '');
    syncNavState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [syncNavState]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]">
      <TopNav page={page} user={user} unreadReplies={unreadReplies} onNavigate={navigate} />
      <PageBackBar
        currentPage={page}
        previousPage={navState.previousPage}
        canGoBack={navState.canGoBack}
        canGoForward={navState.canGoForward}
        onBack={goBack}
        onForward={goForward}
        onHome={() => navigate('home')}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomePage
            stats={stats}
            categories={categories}
            latestReports={latestReports}
            loading={overviewLoading}
            onNavigate={navigate}
            onTrackReference={handleTrackReference}
          />
        )}

        {page === 'about' && <AboutPage onNavigate={navigate} />}

        {page === 'contact' && <ContactPage />}

        {page === 'track' && (
          <TrackPage
            initialRef={trackRef}
            onClearInitialRef={() => setTrackRef('')}
          />
        )}

        {page === 'report' && (
          <ReportIssuePage
            user={user}
            categories={categories}
            onNavigate={navigate}
            onTrackReference={handleTrackReference}
            onReportCreated={() => void loadOverview()}
          />
        )}

        {page === 'login' && (
          <AuthPage
            mode="login"
            onNavigate={navigate}
            onAuthenticated={handleAuthenticated}
          />
        )}

        {page === 'register' && (
          <AuthPage
            mode="register"
            onNavigate={navigate}
            onAuthenticated={handleAuthenticated}
          />
        )}

        {page === 'user-dashboard' && user && (
          <UserDashboard
            user={user}
            onNavigate={navigate}
            onTrackReference={handleTrackReference}
            onUnreadChanged={setUnreadReplies}
            onLogout={() => void handleLogout()}
          />
        )}

        {page === 'officer-dashboard' && user && (user.role === 'officer' || user.role === 'admin') && (
          <OfficerDashboard
            user={user}
            categories={categories}
            onLogout={() => void handleLogout()}
          />
        )}

        {page === 'admin-dashboard' && user && user.role === 'admin' && (
          <AdminDashboard
            user={user}
            onLogout={() => void handleLogout()}
            onDataChanged={() => void loadOverview()}
          />
        )}

        {(page === 'user-dashboard' ||
          page === 'officer-dashboard' ||
          page === 'admin-dashboard') &&
          !user && (
            <AuthPage
              mode="login"
              onNavigate={navigate}
              onAuthenticated={handleAuthenticated}
            />
          )}

        {page === 'xampp-guide' && <ReferenceDocsPage />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
