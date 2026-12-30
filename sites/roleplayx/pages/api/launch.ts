import type {NextApiRequest,NextApiResponse} from 'next';
import {handoff} from '@/lib/availability.mjs';
import cases from '@/messages/cases.json';

export default async function launch(req:NextApiRequest,res:NextApiResponse){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Robots-Tag','noindex');
 if(req.method!=='GET')return res.status(405).end();
 const target=await handoff(process.env,cases.map(c=>c.key),new URL(req.url!,'https://mothle.com').searchParams);
 if(!target)return res.status(400).end();
 return res.redirect(302,target);
}
