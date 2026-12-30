import {localeCodes,languageLinks} from '@/lib/locales';
import type {MetadataRoute} from 'next';
import {indexing,siteUrl} from '@/lib/config';
import {getCatalog} from '@/lib/catalog';
import {product,solutions} from '@/lib/content';
import {marketPageEntries, navigationPages} from '@/lib/market-pages';
import {previewEntries} from '@/lib/product-previews';
import {editorialEntries} from '@/lib/editorial';

export const dynamic='force-static';

export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  if(!indexing)return [];
  const catalog=await getCatalog();
  return ['/','/product/','/solutions/','/experiences/','/experiences/leadership/','/experiences/sales/','/experiences/career/','/experiences/build/',
    '/contact/','/pricing/','/resources/','/resources/practice-guide/','/about/','/trust-security/',
    ...marketPageEntries.map(([route])=>'/'+route+'/'),...Object.keys(navigationPages).map(route=>'/'+route+'/'),
    ...[...previewEntries,...editorialEntries].map(([route])=>'/'+route+'/'),
    ...product.map(item=>'/product/'+item.slug+'/'),...solutions.map(item=>'/solutions/'+item.slug+'/'),
    ...catalog.filter(item=>item.published).map(item=>'/experiences/'+item.slug+'/')].flatMap(path=>[path,...localeCodes.map(lang=>"/"+lang+path)].map(p=>({url:siteUrl+p,alternates:{languages:Object.fromEntries(Object.entries(languageLinks(path)).map(([l,u])=>[l,siteUrl+u]))}})));
}
