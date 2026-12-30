import {languageLinks,type Locale,prefix} from './locales';
import {indexing,siteUrl} from './config';

export function metadata(title:string, description:string, path='/', eligible=true,lang:Locale='en') {
  const robots = indexing && eligible;
  return {
    title, description, referrer:'strict-origin-when-cross-origin', metadataBase:new URL(siteUrl), alternates:{canonical:path,languages:languageLinks(path.slice(prefix(lang).length))},
    robots:{index:robots,follow:robots},
    openGraph:{type:'website',title,description,url:path,siteName:'RoleplayX',locale:({ko:'ko_KR',zh:'zh_CN',ja:'ja_JP',en:'en_US'})[lang],images:[{url:'/social.png',width:1200,height:630,alt:'RoleplayX · Real conversations. Real challenges. Real growth.'}]},
    twitter:{card:'summary_large_image',title,description,images:['/social.png']},
  };
}

export function applyMetadata(title:string,description:string,path='/',lang:Locale='en',eligible=true) {
  document.title=title;
  const setMeta=(selector:string,attribute:string,value:string)=>{
    let element=document.querySelector<HTMLMetaElement>(selector);
    if(!element){element=document.createElement('meta');document.head.append(element);}
    element.setAttribute(attribute,value);
  };
  const canonical=new URL(path,siteUrl).href;
  const robots=indexing&&eligible?'index, follow':'noindex, nofollow';
  setMeta('meta[name="description"]','content',description);
  setMeta('meta[name="robots"]','content',robots);
  setMeta('meta[property="og:title"]','content',title);
  setMeta('meta[property="og:description"]','content',description);
  setMeta('meta[property="og:url"]','content',canonical);
  setMeta('meta[property="og:locale"]','content',({ko:'ko_KR',zh:'zh_CN',ja:'ja_JP',en:'en_US'})[lang]);
  setMeta('meta[name="twitter:title"]','content',title);
  setMeta('meta[name="twitter:description"]','content',description);
  let canonicalLink=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if(!canonicalLink){canonicalLink=document.createElement('link');canonicalLink.rel='canonical';document.head.append(canonicalLink);}
  canonicalLink.href=canonical;
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link)=>link.remove());
  for(const [locale,href] of Object.entries(languageLinks(path.slice(prefix(lang).length)))){
    const alternate=document.createElement('link');
    alternate.rel='alternate';
    alternate.hreflang=locale;
    alternate.href=new URL(String(href),siteUrl).href;
    document.head.append(alternate);
  }
}

export function structuredData(data: Record<string,unknown>) {
  return JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
}
