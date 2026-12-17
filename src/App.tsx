import React, { useState, useEffect, lazy, Suspense } from 'react';
import Modal from './components/Modal';
import GoldButton from './components/GoldButton';
import { useAdminStore } from './hooks/useAdminStore';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import VibeCoderThemeView from './components/vibecoder/VibeCoderThemeView';

const DarkPortfolioView = lazy(() => import('./components/DarkPortfolioView'));
const ParallaxTechBackground = lazy(() => import('./components/ParallaxTechBackground'));
const ArticlesPage = lazy(() => import('./components/ArticlesPage'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const LinkedInScraperDashboard = lazy(() => import('./components/LinkedInScraperDashboard'));
const StatsDashboard = lazy(() => import('./components/StatsDashboard'));
const StatsPasscodeGate = lazy(() => import('./components/StatsPasscodeGate'));
const StudioPage = lazy(() => import('./components/studio/StudioPage'));

// ─── Admin Login Modal ────────────────────────────────────────
interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (password: string) => boolean;
}

const AdminLoginModal: React.FC<AdminLoginProps> = ({ isOpen, onClose, onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const ok = onLogin(password);
    setLoading(false);
    if (!ok) {
      setError(true);
      setPassword('');
    }
  };

  const handleClose = () => {
    setPassword('');
    setError(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Administrator Authentication">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-ink-300 leading-relaxed">
          Enter admin credentials to manage portfolio content, project case studies, and configuration.
        </p>
        <div>
          <label
            htmlFor="admin-password"
            className="block text-[0.6875rem] uppercase tracking-widest font-bold text-ink-400 mb-1.5"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoFocus
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(false);
            }}
            autoComplete="current-password"
            className={[
              'w-full rounded-lg border px-4 py-2.5 text-sm text-white bg-[#0E1017] transition-colors',
              error
                ? 'border-red-500 focus:border-red-500'
                : 'border-[#262A38] focus:border-gold-500 focus:outline-none',
            ].join(' ')}
            placeholder="••••••••••"
            aria-describedby={error ? 'login-error' : undefined}
            aria-invalid={error}
          />
          {error && (
            <p id="login-error" role="alert" className="mt-1.5 text-xs text-red-400">
              Invalid credentials. Access denied.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <GoldButton type="button" variant="outline" size="sm" onClick={handleClose}>
            Cancel
          </GoldButton>
          <GoldButton type="submit" size="sm" loading={loading}>
            Sign In
          </GoldButton>
        </div>
      </form>
    </Modal>
  );
};

// ─── Main Application ──────────────────────────────────────────
function PortfolioApp() {
  const { theme } = useTheme();
  const {
    store,
    session,
    login,
    logout,
    updateConfig,
    addProject,
    updateProject,
    deleteProject,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    addSkill,
    updateSkill,
    deleteSkill,
    addArticle,
    updateArticle,
    deleteArticle,
    incrementArticleRead,
    resetStore,
  } = useAdminStore();

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  // Exact route checks
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname.replace(/\/+$/, '') || '/';
    }
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.replace(/\/+$/, '') || '/';
      setCurrentPath(p);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isAdminRoute = currentPath === '/admin';
  const isStatsRoute = currentPath === '/stats';
  const isStudioRoute = currentPath === '/studio' || currentPath.startsWith('/studio/');
  const isScraperRoute =
    currentPath === '/tools/linkedin' ||
    currentPath === '/dashboard' ||
    currentPath === '/scraper';
  const isArticlesRoute =
    currentPath === '/articles' ||
    currentPath === '/blogs' ||
    currentPath.startsWith('/articles/') ||
    currentPath.startsWith('/blogs/');

  const [statsUnlocked, setStatsUnlocked] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('stats_auth_unlocked') === 'true';
    }
    return false;
  });

  const isStatsAllowed = statsUnlocked || session.authenticated;

  // Dynamic route-aware SEO title, OG metadata, theme-color, and robots meta
  useEffect(() => {
    const isPrivate = isAdminRoute || isStatsRoute || isScraperRoute;
    const robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.content = isPrivate
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    }

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = content;
    };
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (isStudioRoute) {
      const studioTitle = 'BramKoes Digital Studio — Independent Digital Product Studio';
      const studioDesc =
        'BramKoes Digital Studio is an independent studio crafting thoughtful, high-precision digital products and interactive experiences — home of Bumantara Sky Map & Noor.';
      const studioOgImg = 'https://bramkoes.my.id/studio/bramkoes-og.jpg';
      document.title = studioTitle;
      document.documentElement.style.backgroundColor = '#040710';
      setMeta('meta[name="theme-color"]', '#040710');
      setMeta('meta[name="description"]', studioDesc);
      setMeta('meta[property="og:title"]', studioTitle);
      setMeta('meta[property="og:description"]', studioDesc);
      setMeta('meta[property="og:url"]', 'https://bramkoes.my.id/studio');
      setMeta('meta[property="og:image"]', studioOgImg);
      setMeta('meta[property="og:image:secure_url"]', studioOgImg);
      setMeta('meta[name="twitter:title"]', studioTitle);
      setMeta('meta[name="twitter:description"]', studioDesc);
      setMeta('meta[name="twitter:image"]', studioOgImg);
      if (canonical) canonical.href = 'https://bramkoes.my.id/studio';
      return;
    }

    document.documentElement.style.backgroundColor = '';
    setMeta('meta[name="theme-color"]', '#063D2B');
    const homeDesc =
      'Hire Bramastyo Kusumo — Senior Full-Stack (React, Laravel), Flutter Mobile & AI Developer with 13+ years & 50+ shipped projects. Available remote worldwide.';
    const homeOgTitle = 'Bramastyo Kusumo — Full-Stack, Flutter & AI Developer';
    const homeOgDesc =
      '13+ years building reliable web platforms (React, Laravel, Node.js), Flutter mobile apps, and practical AI systems. 50+ shipped projects — available remote worldwide.';
    const homeOgImg = 'https://bramkoes.my.id/images/og-card.jpg';
    setMeta('meta[name="description"]', homeDesc);
    setMeta('meta[property="og:title"]', homeOgTitle);
    setMeta('meta[property="og:description"]', homeOgDesc);
    setMeta('meta[property="og:url"]', 'https://bramkoes.my.id/');
    setMeta('meta[property="og:image"]', homeOgImg);
    setMeta('meta[property="og:image:secure_url"]', homeOgImg);
    setMeta('meta[name="twitter:title"]', homeOgTitle);
    setMeta('meta[name="twitter:description"]', homeOgDesc);
    setMeta('meta[name="twitter:image"]', homeOgImg);
    if (canonical) canonical.href = 'https://bramkoes.my.id/';

    if (isStatsRoute) {
      document.title = 'Visitor Telemetry — Bramastyo Kusumo';
    } else if (isScraperRoute) {
      document.title = 'LinkedIn Intelligence Tool — Bramastyo Kusumo';
    } else if (isAdminRoute) {
      document.title = 'Admin Console — Bramastyo Kusumo';
    } else {
      document.title = homeOgTitle;
    }
  }, [isAdminRoute, isStatsRoute, isScraperRoute, isStudioRoute]);

  useEffect(() => {
    // Non-blocking, interaction-deferred visitor tracking so Firebase stays completely out of the initial critical load
    let triggered = false;
    let fallbackTimer = 0;

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
    };

    const run = () => {
      if (triggered) return;
      triggered = true;
      window.clearTimeout(fallbackTimer);
      cleanupListeners();
      import('./services/visitorTracker')
        .then(({ trackVisitor }) => trackVisitor(currentPath))
        .catch(() => {});
    };

    const onFirstInteraction = () => run();

    window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', onFirstInteraction, { once: true, passive: true });
    window.addEventListener('scroll', onFirstInteraction, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });
    // Fallback timer ensures passive visitors are still counted after initial paint settles
    fallbackTimer = window.setTimeout(run, 8000);

    return () => {
      window.clearTimeout(fallbackTimer);
      cleanupListeners();
    };
  }, [currentPath]);

  useEffect(() => {
    if (isAdminRoute) {
      if (session.authenticated) {
        setShowAdmin(true);
      } else {
        setShowLoginModal(true);
      }
    }
  }, [isAdminRoute, session.authenticated]);

  const handleAdminTrigger = () => {
    if (session.authenticated) {
      setShowAdmin(true);
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLogin = (password: string): boolean => {
    const ok = login(password);
    if (ok) {
      setShowLoginModal(false);
      setShowAdmin(true);
    }
    return ok;
  };

  const handleLogout = () => {
    logout();
    setShowAdmin(false);
    if (isAdminRoute && typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      setCurrentPath('/');
    }
  };

  const navigateTo = (path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Dedicated independent product studio portal (/studio) — isolated Obsidian + Champagne Gold room
  if (isStudioRoute) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#040710]" />}>
        <StudioPage onNavigate={navigateTo} />
      </Suspense>
    );
  }

  // If Vibe Coder theme is active and not on a special tool route, render Vibe Coder experience
  if (theme === 'vibecoder' && !isScraperRoute && !isStatsRoute && !isArticlesRoute) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#141413] relative">
        <VibeCoderThemeView
          store={store}
          onAdminClick={handleAdminTrigger}
          onNavigate={navigateTo}
        />


        {/* Admin Login Modal */}
        <AdminLoginModal
          isOpen={showLoginModal}
          onClose={() => {
            setShowLoginModal(false);
            if (isAdminRoute) navigateTo('/');
          }}
          onLogin={handleLogin}
        />

        {/* Admin Dashboard */}
        <Suspense fallback={null}>
          {showAdmin && session.authenticated && (
            <AdminDashboard
              store={store}
              onLogout={handleLogout}
              onUpdateConfig={updateConfig}
              onAddProject={addProject}
              onUpdateProject={updateProject}
              onDeleteProject={deleteProject}
              onAddMilestone={addMilestone}
              onUpdateMilestone={updateMilestone}
              onDeleteMilestone={deleteMilestone}
              onAddSkill={addSkill}
              onUpdateSkill={updateSkill}
              onDeleteSkill={deleteSkill}
              onAddArticle={addArticle}
              onUpdateArticle={updateArticle}
              onDeleteArticle={deleteArticle}
              onReset={resetStore}
            />
          )}
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C10] text-[#E1E4EA] selection:bg-gold-500/30 selection:text-gold-200 relative">
      {/* Matte Titanium Micro-Grain Overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Elegant Vector & Terminal Animated Parallax Background */}
      <Suspense fallback={null}>
        <ParallaxTechBackground />
      </Suspense>

      {/* Skip to main content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-gold-500 focus:text-canvas focus:text-xs focus:font-bold focus:rounded-md"
      >
        Skip to main content
      </a>

      {isScraperRoute ? (
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center font-sans text-sm text-gold-400">
              Loading tools...
            </div>
          }
        >
          <LinkedInScraperDashboard onBackToPortfolio={() => navigateTo('/')} />
        </Suspense>
      ) : isStatsRoute ? (
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center font-sans text-sm text-gold-400">
              Loading visitor telemetry...
            </div>
          }
        >
          {isStatsAllowed ? (
            <StatsDashboard
              onBackToPortfolio={() => navigateTo('/')}
              onLock={() => {
                sessionStorage.removeItem('stats_auth_unlocked');
                setStatsUnlocked(false);
              }}
            />
          ) : (
            <StatsPasscodeGate
              onUnlock={() => setStatsUnlocked(true)}
              onBackToPortfolio={() => navigateTo('/')}
            />
          )}
        </Suspense>
      ) : isArticlesRoute && session.authenticated ? (
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center font-sans text-sm text-gold-400">
              Loading articles...
            </div>
          }
        >
          <ArticlesPage
            articles={store.articles || []}
            onBackToPortfolio={() => navigateTo('/')}
            onIncrementRead={incrementArticleRead}
            currentPath={currentPath}
            onNavigate={navigateTo}
          />
        </Suspense>
      ) : (
        <Suspense
          fallback={
            <div className="flex h-screen items-center justify-center font-sans text-sm text-gold-400">
              Loading portfolio...
            </div>
          }
        >
          <DarkPortfolioView
            store={store}
            onAdminClick={handleAdminTrigger}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}



      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          if (isAdminRoute) navigateTo('/');
        }}
        onLogin={handleLogin}
      />

      {/* Admin Dashboard */}
      <Suspense fallback={null}>
        {showAdmin && session.authenticated && (
          <AdminDashboard
            store={store}
            onLogout={handleLogout}
            onUpdateConfig={updateConfig}
            onAddProject={addProject}
            onUpdateProject={updateProject}
            onDeleteProject={deleteProject}
            onAddMilestone={addMilestone}
            onUpdateMilestone={updateMilestone}
            onDeleteMilestone={deleteMilestone}
            onAddSkill={addSkill}
            onUpdateSkill={updateSkill}
            onDeleteSkill={deleteSkill}
            onAddArticle={addArticle}
            onUpdateArticle={updateArticle}
            onDeleteArticle={deleteArticle}
            onReset={resetStore}
          />
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioApp />
    </ThemeProvider>
  );
}
