import {languageLinks,type Locale,prefix} from './locales';
import type {Metadata} from 'next';
import {indexing,siteUrl} from './config';

export function metadata(title:string, description:string, path='/', eligible=true,lang:Locale='en'):Metadata {
  title = title.replace(/ \| RoleplayX$/, ' | RoleplayX by Mothle').replace(/^RoleplayX \|/, 'Mothle | RoleplayX ·');
  const robots = indexing && eligible;
  return {
    title, description, referrer:'strict-origin-when-cross-origin', metadataBase:new URL(siteUrl), alternates:{canonical:path,languages:languageLinks(path.slice(prefix(lang).length))},
    robots:{index:robots,follow:robots},
    openGraph:{type:'website',title,description,url:path,siteName:'Mothle — More than learning',locale:({ko:'ko_KR',zh:'zh_CN',ja:'ja_JP',en:'en_US'})[lang],images:[{url:'/social.png',width:1200,height:630,alt:'RoleplayX · Real conversations. Real challenges. Real growth.'}]},
    twitter:{card:'summary_large_image',title,description,images:['/social.png']},
  };
}

export function structuredData(data: Record<string,unknown>) {
  return JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
}
