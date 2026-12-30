import {Language} from './language';
import Link from 'next/link';
import {AudioLines} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {appLink} from '@/lib/config';
import {getNavigation, legalLinks} from '@/lib/navigation';
import {TrackedLink} from './integrations';
import {NavEntry, SiteNavigation} from './site-navigation';

export function Logo({base=''}:{base?:string}={}) {
  return <Link href={base+'/'} className="logo" aria-label="Mothle home · More than learning"><span className="brandmark"><AudioLines size={22} strokeWidth={2.4}/></span><span className="mothle-name">Mothle<small>More than learning</small></span></Link>;
}

async function navigationLabels() {
  const t = await getTranslations('Navigation');
  const groups = getNavigation({
    platform:t('platform'), solutions:t('solutions'), experiences:t('experiences'),
    resources:t('resources'), company:t('company'),
  });
  return {t, groups, comingSoon:t('comingSoon'), account:{label:t('login'),href:process.env.SITES_INBOX==='1'?'/api/launch/?action=login&lang=en':appLink(process.env.ROLEPLAYX_LOGIN_PATH)}};
}

export async function Header() {
  const {t, groups, comingSoon, account} = await navigationLabels();
  return <header className="site-header">
    <a href="#main" className="skip">Skip to content</a>
    <div className="wrap header-inner">
      <Logo/>
      <SiteNavigation groups={groups} pricing={t('pricing')} account={account} comingSoon={comingSoon} tryRoleplay={t('tryRoleplay')}/>
      <div className="header-actions"><Language/>
        {account.href
          ? <TrackedLink href={account.href} eventId="login" className="header-login" variant="outline">{account.label}</TrackedLink>
          : <span className="header-login offline" role="link" aria-disabled="true" aria-label={account.label + ' ' + comingSoon} title={comingSoon}>{account.label}</span>}
        <TrackedLink href="/experiences/" eventId="header-roleplay" className="header-try" variant="outline">{t('tryRoleplay')}</TrackedLink>
        <TrackedLink href="/contact/" eventId="header-demo">{t('demo')}</TrackedLink>
      </div>
    </div>
  </header>;
}

export async function Footer() {
  const {t, groups, comingSoon, account} = await navigationLabels();
  const signup = appLink(process.env.ROLEPLAYX_SIGNUP_PATH);
  return <footer className="footer">
    <div className="wrap">
      <div className="footer-brand"><div><Logo/><p>RoleplayX · AI roleplay for conversations that shape how people work.</p></div>
        <div className="footer-account">
          <NavEntry item={account} comingSoon={comingSoon}/>
          {signup && <Link className="nav-entry" href={signup}>Sign up</Link>}
          <Link className="nav-entry" href="/pricing/">{t('pricing')}</Link>
        </div>
      </div>
      <nav className="footer-grid" aria-label="Footer navigation">
        {groups.map(group => <section key={group.id}>
          <h2>{group.label}</h2>
          {group.sections.map(section => <ul key={section.heading} aria-label={section.heading}>
            {section.items.map(item => <li key={item.label}><NavEntry item={item} comingSoon={comingSoon}/></li>)}
          </ul>)}
          {group.featured && <NavEntry item={group.featured} comingSoon={comingSoon}/>}
        </section>)}
      </nav>
      <div className="footer-bottom"><span>© {new Date().getUTCFullYear()} Mothle</span>
        <nav aria-label="Legal and technical information">{legalLinks.map(item => <NavEntry key={item.label} item={item} comingSoon={comingSoon}/>)}</nav>
      </div>
    </div>
  </footer>;
}
