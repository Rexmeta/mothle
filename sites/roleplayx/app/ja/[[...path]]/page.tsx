import {meta,paths,Local,type Params} from '@/components/local-pages';
export const generateStaticParams=()=>paths('ja');
export const generateMetadata=(props:Params)=>meta('ja',props);
export default function Page(props:Params){return <Local lang="ja" {...props}/>}
