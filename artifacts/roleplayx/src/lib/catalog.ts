import {useEffect, useState} from 'react';
import {appLink, httpsUrl} from './config';
import {clientEnv} from './config';
import {exampleExperiences, type Experience} from './content';

function cleanString(value: unknown, max = 400) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanList(value: unknown) {
  return Array.isArray(value) ? value.map(item => cleanString(item, 72)).filter(Boolean).slice(0, 12) : [];
}

function publishedExperience(value: unknown): Experience | undefined {
  if (!value || typeof value !== 'object') return;
  const record = value as Record<string, unknown>;
  const slug = cleanString(record.slug, 72);
  const title = cleanString(record.title, 120);
  const launchPath = cleanString(record.launchPath, 180);
  const minutes = record.minutes;
  if (['build','sales','leadership','career'].includes(slug) || record.published !== true || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title ||
      !launchPath.startsWith('/try/') || !appLink(launchPath) || typeof minutes !== 'number' ||
      !Number.isFinite(minutes) || minutes <= 0) return;
  const portrait = httpsUrl(cleanString(record.portrait, 1024))?.href ??
    exampleExperiences.find(item => item.slug === slug)?.portrait ?? '/portraits/maya.jpg';
  const experience = {
    slug,title,launchPath,minutes,portrait,published:true,
    hook:cleanString(record.hook), category:cleanString(record.category, 72),
    role:cleanString(record.role, 110), situation:cleanString(record.situation, 800),
    objective:cleanString(record.objective, 700), difficulty:cleanString(record.difficulty, 72),
    skills:cleanList(record.skills), languages:cleanList(record.languages),
  };
  if (!experience.hook || !experience.category || !experience.role || !experience.situation ||
      !experience.objective || !experience.difficulty || !experience.skills.length || !experience.languages.length) return;
  return experience;
}

export async function getCatalog(): Promise<Experience[]> {
  const endpoint = httpsUrl(clientEnv('ROLEPLAYX_CATALOG_URL'));
  if (!endpoint && clientEnv('ROLEPLAYX_FIXTURES') === '1' && import.meta.env.DEV) {
    return exampleExperiences;
  }
  if (!endpoint) return [];
  try {
    const response = await fetch(endpoint, {signal:AbortSignal.timeout(6500), credentials:'omit'});
    if (!response.ok) return [];
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object' || !('experiences' in payload) || !Array.isArray(payload.experiences)) return [];
    const published = new Map<string, Experience>();
    for (const entry of payload.experiences.slice(0, 500)) {
      const parsed = publishedExperience(entry);
      if (parsed && !published.has(parsed.slug)) published.set(parsed.slug, parsed);
    }
    return [...published.values()];
  } catch {
    return [];
  }
}

export function useCatalog() {
  const [catalog, setCatalog] = useState<Experience[]>([]);
  useEffect(() => {
    let active = true;
    void getCatalog().then((items) => {
      if (active) setCatalog(items);
    });
    return () => { active = false; };
  }, []);
  return catalog;
}
