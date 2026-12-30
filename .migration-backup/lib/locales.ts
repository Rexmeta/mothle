export const localeCodes=['ko','zh','ja'] as const;
export type Lang=typeof localeCodes[number];
export type Locale=Lang|'en';
export const tag={en:'en',ko:'ko',zh:'zh-Hans',ja:'ja'};
export const prefix=(lang:Locale)=>lang==='en'?'':'/'+lang;
export const words=(lang:Lang,s:string)=>s.split('|')[localeCodes.indexOf(lang)];
export function languageLinks(path:string){
 return Object.fromEntries([['en',path],['x-default',path],...localeCodes.map(l=>[tag[l],prefix(l)+path])])
}
