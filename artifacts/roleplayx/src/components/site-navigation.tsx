'use client';

import {Link} from 'wouter';
import {ChevronDown, Menu} from 'lucide-react';
import {useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode} from 'react';
import type {NavGroup, NavItem} from '@/lib/navigation';

export function NavEntry({item, comingSoon}: {item:NavItem; comingSoon:string}) {
  if (item.href?.startsWith('https://')) return <a className="nav-entry" href={item.href}>{item.label}{item.status && <span className="nav-status">{item.status}</span>}</a>;
  return item.href
    ? <Link className="nav-entry" href={item.href}>{item.label}{item.status && <span className="nav-status">{item.status}</span>}</Link>
    : <span className="nav-entry nav-disabled" role="link" aria-disabled="true">{item.label}<span className="nav-status">{comingSoon}</span></span>;
}

export function SiteNavigation({base='',menu='Navigation menu',groups, pricing, account, comingSoon, tryRoleplay}: {
  base?:string;menu?:string; groups:NavGroup[]; pricing:string; account:NavItem; comingSoon:string; tryRoleplay:string;
}) {
  const desktop = useRef<HTMLElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);

  function closeAll() {
    desktop.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(group => {group.open = false;});
    mobile.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(group => {group.open = false;});
    if (mobile.current) mobile.current.open = false;
  }

  useEffect(() => {
    function closeOutside(event:PointerEvent) {
      if (event.target instanceof Node && !desktop.current?.contains(event.target) && !mobile.current?.contains(event.target)) closeAll();
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  function handleEscape(event:KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return;
    const panel = event.currentTarget.querySelector<HTMLDetailsElement>('details[open]');
    if (!panel) return;
    event.preventDefault();
    panel.open = false;
    panel.querySelector('summary')?.focus();
  }

  function closeOnLink(event:MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest('a[href]')) closeAll();
  }

  function renderGroups(mode:'desktop'|'mobile') {
    const items: ReactNode[] = groups.map(group => <details className="nav-group" name={'site-nav-' + mode} key={group.id}>
      <summary>{group.label}<ChevronDown aria-hidden="true" size={14}/></summary>
      <div className="nav-menu" data-nav-group={group.id}>
        <div className="nav-columns">
          {group.sections.map(section => <section key={section.heading} className="nav-column">
            <h2>{section.heading}</h2>
            <ul>{section.items.map(item => <li key={item.label}><NavEntry item={item} comingSoon={comingSoon}/></li>)}</ul>
          </section>)}
        </div>
        {group.featured && <div className="nav-featured"><NavEntry item={group.featured} comingSoon={comingSoon}/></div>}
      </div>
    </details>);
    items.splice(items.length - 1, 0, <Link key="pricing" className="nav-single" href={base+'/pricing/'}>{pricing}</Link>);
    return items;
  }

  return <>
    <nav className="desktop-nav" aria-label={menu} ref={desktop} onKeyDown={handleEscape} onClick={closeOnLink}>{renderGroups('desktop')}</nav>
    <details className="mobile-nav" ref={mobile}>
      <summary aria-label={menu} onKeyDown={event=>{if(event.key==='Escape') closeAll();}}><Menu aria-hidden="true" size={24}/></summary>
      <nav aria-label={menu} onClick={closeOnLink} onKeyDown={event=>{
        if (event.key === 'Escape' && !event.currentTarget.querySelector('details[open]')) {
          closeAll();
          mobile.current?.querySelector('summary')?.focus();
        } else handleEscape(event);
      }}>
        {renderGroups('mobile')}
        <NavEntry item={account} comingSoon={comingSoon}/>
        <Link className="nav-single" href={base+'/experiences/'}>{tryRoleplay}</Link>
      </nav>
    </details>
  </>;
}
