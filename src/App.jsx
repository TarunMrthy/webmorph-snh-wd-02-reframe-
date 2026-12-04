import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import OnboardingTour from './components/common/OnboardingTour';
import Toast from './components/common/Toast';
import LayoutInspectorDrawer from './components/dashboard/LayoutInspectorDrawer';
import WorkspaceOverlay from './components/dashboard/WorkspaceOverlay';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import ContactSection from './components/sections/ContactSection';
import HeroSection from './components/sections/HeroSection';
import HowItWorksSection from './components/sections/HowItWorksSection';
import NotFoundPage from './components/sections/NotFoundPage';
import PrivacyPage from './components/sections/PrivacyPage';
import TechStackSection from './components/sections/TechStackSection';
import TermsPage from './components/sections/TermsPage';
import { useIntentStore } from './store/intentStore';

const VALID_HASHES = new Set([
  '',
  '#home',
  '#how-it-works',
  '#stack',
  '#demo',
  '#contact',
]);

const ROUTE_META = {
  home: {
    title: 'Reframe — Intent-Native Analytics Dashboard',
    description:
      'Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms.',
    url: 'https://yourdomain.com',
  },
  workspace: {
    title: 'Workspace — Reframe Intent-Native Analytics Dashboard',
    description:
      'Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms.',
    url: 'https://yourdomain.com/workspace',
  },
  privacy: {
    title: 'Privacy Policy — Reframe',
    description:
      'Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms.',
    url: 'https://yourdomain.com/privacy',
  },
  terms: {
    title: 'Terms of Service — Reframe',
    description:
      'Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms.',
    url: 'https://yourdomain.com/terms',
  },
  notFound: {
    title: '404 — Page Not Found | Reframe',
    description:
      'Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms.',
    url: 'https://yourdomain.com/404',
  },
};

function updateHeadMeta(meta) {
  document.title = meta.title;
  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', meta.url);
  setMeta('link[rel="canonical"]', 'href', meta.url);
}

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const notFound = useIntentStore((s) => s.notFound);
  const workspaceOpen = useIntentStore((s) => s.workspaceOpen);
  const setNotFound = useIntentStore((s) => s.setNotFound);
  const setWorkspaceOpen = useIntentStore((s) => s.setWorkspaceOpen);
  const applyHashIntent = useIntentStore((s) => s.applyHashIntent);
  const initSyncChannel = useIntentStore((s) => s.initSyncChannel);
  const startOnboardingIfNew = useIntentStore((s) => s.startOnboardingIfNew);

  useEffect(() => {
    const cleanupSync = initSyncChannel();
    const timer = setTimeout(() => {
      startOnboardingIfNew();
    }, 650);
    return () => {
      cleanupSync();
      clearTimeout(timer);
    };
  }, [initSyncChannel, startOnboardingIfNew]);

  useEffect(() => {
    const syncRoute = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;

      if (path === '/workspace') {
        setActivePage('home');
        useIntentStore.setState({ workspaceOpen: true, notFound: false });
        if (hash.startsWith('#intent=')) applyHashIntent();
        return;
      }

      if (path === '/privacy') {
        setActivePage('privacy');
        useIntentStore.setState({ workspaceOpen: false, notFound: false });
        return;
      }

      if (path === '/terms') {
        setActivePage('terms');
        useIntentStore.setState({ workspaceOpen: false, notFound: false });
        return;
      }

      if (path !== '/' && path !== '/index.html') {
        setActivePage('home');
        useIntentStore.setState({ workspaceOpen: false, notFound: true });
        return;
      }

      setActivePage('home');
      if (hash.startsWith('#intent=')) {
        useIntentStore.setState({ workspaceOpen: false, notFound: false });
        applyHashIntent();
        return;
      }

      useIntentStore.setState({
        workspaceOpen: false,
        notFound: Boolean(hash && !VALID_HASHES.has(hash)),
      });
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, [applyHashIntent]);

  useEffect(() => {
    if (notFound) {
      updateHeadMeta(ROUTE_META.notFound);
    } else if (workspaceOpen) {
      updateHeadMeta(ROUTE_META.workspace);
    } else if (activePage === 'privacy') {
      updateHeadMeta(ROUTE_META.privacy);
    } else if (activePage === 'terms') {
      updateHeadMeta(ROUTE_META.terms);
    } else {
      updateHeadMeta(ROUTE_META.home);
    }
  }, [notFound, workspaceOpen, activePage]);

  const handleNavigate = (targetPath) => {
    setNotFound(false);
    setWorkspaceOpen(false);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    if (targetPath === '/privacy') setActivePage('privacy');
    else if (targetPath === '/terms') setActivePage('terms');
    else setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = (targetHash = '#home') => {
    setNotFound(false);
    setWorkspaceOpen(false);
    setActivePage('home');
    const dest = targetHash === '#home' ? '/' : `/${targetHash}`;
    if (window.location.pathname !== '/' || window.location.hash !== targetHash) {
      window.history.pushState(null, '', dest);
    }
    if (targetHash === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const el = document.querySelector(targetHash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 30);
    }
  };

  const handleScrollToDemo = () => {
    setNotFound(false);
    setWorkspaceOpen(false);
    setActivePage('home');
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/#demo');
    }
    setTimeout(() => {
      const el = document.getElementById('demo');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <Navbar onGoHome={handleGoHome} onScrollToDemo={handleScrollToDemo} />
        <Toast />
        <OnboardingTour />
        <WorkspaceOverlay />
        <LayoutInspectorDrawer />

        {notFound ? (
          <main className="flex-1">
            <NotFoundPage onGoHome={handleGoHome} />
          </main>
        ) : activePage === 'privacy' ? (
          <main className="flex-1">
            <PrivacyPage onNavigate={handleNavigate} />
          </main>
        ) : activePage === 'terms' ? (
          <main className="flex-1">
            <TermsPage onNavigate={handleNavigate} />
          </main>
        ) : (
          <main className="flex-1">
            <HeroSection onScrollToDemo={handleScrollToDemo} />
            <HowItWorksSection />
            <TechStackSection />
            <ContactSection />
          </main>
        )}

        <Footer
          onGoHome={handleGoHome}
          onScrollToDemo={handleScrollToDemo}
          onNavigate={handleNavigate}
        />
      </div>
    </MotionConfig>
  );
}
