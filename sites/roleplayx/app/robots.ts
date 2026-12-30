import type {MetadataRoute} from 'next';
import {indexing,siteUrl} from '@/lib/config';

export const dynamic='force-static';

export default function robots():MetadataRoute.Robots {
  return indexing?{rules:{userAgent:'*',allow:'/',disallow:['/api/','/inbox/','/app/','/session/','/account/']},sitemap:siteUrl+'/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}};
}
