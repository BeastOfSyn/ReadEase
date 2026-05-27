import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom';

import {
  PUBLIC_PAGE,
  LOGGED_IN_ONLY,
  NON_LOGGED_ONLY,
  REQUIRE_ADMIN,
  REQUIRE_EDUCATOR,
} from './components/hoc/options';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import LearningArea from './pages/LearningArea';
import ReadingWorkspace from './pages/ReadingWorkspace';
import PhonicsPortal from './pages/PhonicsPortal';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import AdminConsole from './pages/AdminConsole';
import ErrorNotFound from './pages/ErrorNotFound';
import Profile from './pages/Profile';

import Layout from './components/Layout';
import withAuthorization from './components/hoc/withAuthorization';

import './App.css';

import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import '@fontsource/opendyslexic';
import './fonts/Calibri.ttf';
import './fonts/ComicSans.ttf';

/* ── Extract HOC wrappers outside of the render cycle to prevent remounting bugs ── */
const HomeAuth = withAuthorization(Home, PUBLIC_PAGE);
const RegisterAuth = withAuthorization(Register, NON_LOGGED_ONLY);
const LoginAuth = withAuthorization(Login, NON_LOGGED_ONLY);
const WorkspaceAuth = withAuthorization(ReadingWorkspace, LOGGED_IN_ONLY);
const AdminAuth = withAuthorization(AdminConsole, REQUIRE_ADMIN);
const AnalyticsAuth = withAuthorization(AnalyticsDashboard, REQUIRE_EDUCATOR);
const PhonicsAuth = withAuthorization(PhonicsPortal, LOGGED_IN_ONLY);
const LearningAreaAuth = withAuthorization(LearningArea, LOGGED_IN_ONLY);
const ProfileAuth = withAuthorization(Profile, LOGGED_IN_ONLY);
const NotFoundAuth = withAuthorization(ErrorNotFound, PUBLIC_PAGE);

function App() {
  const zoom = useSelector(state => state.ui?.fontSizeMultiplier || 1);
  const theme = useSelector(state => state.ui?.theme || 'cream');
  const fontFamily = useSelector(state => state.ui?.fontFamily || 'Inter');
  const readingRuler = useSelector(state => state.ui?.readingRuler || false);
  const rulerHeight = useSelector(state => state.ui?.rulerHeight || 80);
  const lineSpacing = useSelector(state => state.ui?.lineSpacing || 1.8);
  const letterSpacing = useSelector(state => state.ui?.letterSpacing || 0);

  /* ── Track whether anything is in native fullscreen ─── */
  const [isAnyFullscreen, setIsAnyFullscreen] = useState(false);
  useEffect(() => {
    const handler = () => setIsAnyFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  /* ── Theme: defer body class change when fullscreen is active
       to prevent layout shift that kicks browser out of FS ─── */
  const pendingThemeRef = useRef(theme);
  pendingThemeRef.current = theme;

  useEffect(() => {
    if (isAnyFullscreen) return;           // skip while fullscreen
    document.body.className = `theme-${theme}`;
  }, [theme, isAnyFullscreen]);

  // Apply any deferred theme change when fullscreen exits
  useEffect(() => {
    if (!isAnyFullscreen) {
      document.body.className = `theme-${pendingThemeRef.current}`;
    }
  }, [isAnyFullscreen]);

  // Smooth ruler tracking with requestAnimationFrame
  const rulerRef = useRef(null);
  const latestY = useRef(window.innerHeight / 2);
  const rafId = useRef(null);

  const animateRuler = useCallback(() => {
    if (rulerRef.current) {
      const targetTop = latestY.current - rulerHeight / 2;
      rulerRef.current.style.top = `${targetTop}px`;
    }
    rafId.current = requestAnimationFrame(animateRuler);
  }, [rulerHeight]);

  useEffect(() => {
    if (!readingRuler || isAnyFullscreen) {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      return;
    }
    const handleMouseMove = (e) => { latestY.current = e.clientY; };
    window.addEventListener('mousemove', handleMouseMove);
    rafId.current = requestAnimationFrame(animateRuler);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [readingRuler, isAnyFullscreen, animateRuler]);

  /* ── Hide global ruler when fullscreen is active (the FS panel has its own) ── */
  const showGlobalRuler = readingRuler && !isAnyFullscreen;

  return (
    <div style={{ zoom: zoom, fontFamily: fontFamily, lineHeight: lineSpacing, letterSpacing: `${letterSpacing}px`, minHeight: '100vh' }}>
      <BrowserRouter>
        <Layout>
          {showGlobalRuler && (
            <div className="reading-ruler-overlay">
              <div
                ref={rulerRef}
                className="reading-ruler-hole"
                style={{ height: `${rulerHeight}px`, top: `${window.innerHeight / 2 - rulerHeight / 2}px` }}
              ></div>
            </div>
          )}
          <Switch>
            <Route path='/' exact component={HomeAuth} />
            <Route path='/register' exact component={RegisterAuth} />
            <Route path='/login' exact component={LoginAuth} />
            <Route path='/auth/callback' exact component={AuthCallback} />
            <Route path='/workspace' exact component={WorkspaceAuth} />
            <Route path='/admin' exact component={AdminAuth} />
            <Route path='/analytics' exact component={AnalyticsAuth} />
            <Route path='/phonics' exact component={PhonicsAuth} />
            <Route path='/learningarea' exact component={LearningAreaAuth} />
            <Route path='/profile' exact component={ProfileAuth} />
            <Route path='/' component={NotFoundAuth} />
          </Switch>
        </Layout>
      </BrowserRouter>
    </div>
  );
}

export default App;
