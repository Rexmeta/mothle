import {useEffect} from 'react';
import {Router as WouterRouter, useLocation} from 'wouter';
import {ErrorBoundary} from '@/components/error-boundary';
import {Header,Footer} from '@/components/brand';
import {Frame,Local} from '@/components/local-pages';
import Home from '@/pages/Home';
import ContentPage from '@/pages/ContentPage';
import {applyMetadata} from '@/lib/seo';

// 'instant' overrides the smooth scrolling set on <html>.
function scrollToHash() {
  const target = document.getElementById(location.hash.slice(1));
  target?.scrollIntoView({behavior:'instant'});
  return Boolean(target);
}

// Back/forward is left to the browser's own scroll restoration.
function useScrollPosition() {
  useEffect(() => {
    let frame = 0;
    // wouter emits pushState before React renders the new page, so wait a frame.
    const onNavigate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!scrollToHash()) window.scrollTo({top:0,left:0,behavior:'instant'});
      });
    };
    window.addEventListener('pushState',onNavigate);
    // The browser looks for a #section before React has rendered it.
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const direct = location.hash !== '' && entry?.type === 'navigate';
    if (direct) {
      scrollToHash();
      // Images and fonts above the section can still move it until load.
      if (document.readyState !== 'complete') window.addEventListener('load',scrollToHash,{once:true});
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pushState',onNavigate);
      window.removeEventListener('load',scrollToHash);
    };
  }, []);
}

function RoutedApp() {
  useScrollPosition();
  const [location] = useLocation();
  const path = location.replace(/\/+$/, '') || '/';
  const localized = path.match(/^\/(ja|ko|zh)(?:\/(.*))?$/);

  useEffect(() => {
    if (path === '/') {
      document.documentElement.lang = 'en';
      applyMetadata('RoleplayX | AI Roleplay for Workplace Conversations','Prepare your people for the conversations that matter with realistic AI simulations and actionable behavioral feedback.');
    }
  }, [path]);

  if (localized) {
    const lang = localized[1] as 'ja'|'ko'|'zh';
    const parts = localized[2] ? localized[2].split('/').filter(Boolean) : [];
    return <ErrorBoundary resetKey={path}><Frame lang={lang}><Local lang={lang} path={parts}/></Frame></ErrorBoundary>;
  }

  const parts = path === '/' ? [] : path.replace(/^\/|\/$/g,'').split('/');
  return <ErrorBoundary resetKey={path}><Header/><main id="main">{parts.length ? <ContentPage parts={parts}/> : <Home/>}</main><Footer/></ErrorBoundary>;
}

function App() {
  return <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/,'')}><RoutedApp/></WouterRouter>;
}

export default App;
