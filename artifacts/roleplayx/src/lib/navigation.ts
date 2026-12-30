import {appLink, clientEnv} from './config';
import {product, solutions} from './content';
import {marketPageEntries} from './market-pages';
import {previewEntries} from './product-previews';

export type NavItem = { label: string; href?: string; status?: string };
export type NavSection = { heading: string; items: NavItem[] };
export type NavGroup = { id: string; label: string; sections: NavSection[]; featured?: NavItem };

const link = (label: string, href: string): NavItem => ({label, href});
const upcoming = (label: string): NavItem => ({label});
const previewLinks = previewEntries.map(([route, page])=>({label:page.label, href:'/'+route+'/', status:'Preview'}));
const marketLinks = marketPageEntries.map(([route, page]) => link(page.title, '/' + route + '/'));
const solutionLinks = Object.fromEntries(solutions.map(item =>
  [item.slug, link(item.slug === 'talent-development' ? 'Learning & Development' : item.title, '/solutions/' + item.slug + '/')]
));
const industryLinks = marketLinks.filter(item => item.href?.startsWith('/industries/'));
const enterprise = marketLinks.find(item => item.href === '/solutions/enterprise/');
const extendedUseCases = marketLinks.filter(item => item.href?.startsWith('/solutions/') && item !== enterprise);

export const legalLinks = [
  link('Privacy & Data Handling', '/trust-security/'),
  upcoming('Privacy Policy'),
  upcoming('Terms & Conditions'),
  link('Technical Requirements', '/technical-requirements/'),
];

export function getNavigation(labels: Record<string, string>): NavGroup[] {
  return [
    {id:'experiences', label:labels.experiences, sections:[
      {heading:'Roleplay Catalog', items:[
        link('Browse Roleplays', '/experiences/'),
        link('Manager coaching', '/solutions/leadership-development/'),
        link('Sales negotiation', '/solutions/sales-enablement/'),
        link('Customer recovery', '/solutions/customer-service/'),
        link('Leadership Challenges', '/experiences/leadership/'),
        link('Sales Challenges', '/experiences/sales/'),
        link('Career Challenges', '/experiences/career/'),
        link('Build Your Own', appLink(clientEnv('ROLEPLAYX_CUSTOM_DEMO_PATH')) || '/experiences/build/'),
      ]},
    ]},
    {id:'platform', label:labels.platform, sections:[
      {heading:'Products', items:[
        ...product.map(item => link(item.title, '/product/' + item.slug + '/')),
        ...previewLinks.filter(item=>item.href.startsWith('/product/')),
      ]},
      {heading:'Integrations', items:previewLinks.filter(item=>item.href.startsWith('/integrations/'))},
    ], featured:link('Explore the Platform', '/product/')},
    {id:'solutions', label:labels.solutions, sections:[
      {heading:'Industries', items:industryLinks},
      {heading:'Use Cases', items:[
        solutionLinks['sales-enablement'], solutionLinks['customer-service'], solutionLinks['talent-development'],
        ...extendedUseCases, ...(enterprise?[enterprise]:[]), solutionLinks['leadership-development'], solutionLinks['employee-onboarding'], solutionLinks['training-providers'],
      ]},
    ], featured:link('All use cases','/solutions/')},
    {id:'resources', label:labels.resources, sections:[
      {heading:'Explore', items:[
        link('Resource Center', '/resources/'),
        link('Blog', '/resources/blog/'),
        link('Glossary', '/resources/glossary/'), link('News', '/resources/news/'),
      ]},
      {heading:'Library', items:[
        link('AI Roleplay Library', '/experiences/'), link('Practice Guide', '/resources/practice-guide/'),
        link('Case Studies', '/resources/case-studies/'), link('On-Demand Webinars', '/resources/webinars/'), link('Ebooks', '/resources/ebooks/'),
        link('One-Pagers', '/resources/one-pagers/'), link('Reports', '/resources/reports/'),
      ]},
    ]},
    {id:'company', label:labels.company, sections:[
      {heading:'Company', items:[link('About RoleplayX', '/about/'), link('Why RoleplayX', '/why-roleplayx/')]},
      {heading:'Connect', items:[
        link('Contact', '/contact/'), link('Partners', '/partners/'),
        link('FAQ', '/faq/'), link('Trust & Security', '/trust-security/'),
      ]},
    ]},
  ];
}
