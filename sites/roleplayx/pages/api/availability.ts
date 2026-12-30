import type {NextApiRequest,NextApiResponse} from 'next';
import {publicAvailability} from '@/lib/availability.mjs';
import cases from '@/messages/cases.json';
export default async function availability(req:NextApiRequest,res:NextApiResponse){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='GET')return res.status(405).end();
 const locale=req.query.offers;
 return res.status(200).json(await publicAvailability(process.env,cases.map(c=>c.key),locale===undefined?null:String(locale)));
}
