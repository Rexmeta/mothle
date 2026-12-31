import {useEffect} from 'react';
import {Router as WouterRouter, useLocation} from 'wouter';
import {ErrorBoundary} from '@/components/error-boundary';
import {Header,Footer} from '@/components/brand';
import {Frame,Local} from '@/components/local-pages';
import Home from '@/pages/Home';
import ContentPage from '@/pages/ContentPage';
import {applyMetadata} from '@/lib/seo';

function RoutedApp() {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, '') || '/';
  // A footer link should open the next story at its beginning.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({top:0,behavior:'instant'});
  }, [path]);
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
