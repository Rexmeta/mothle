import {meta,paths,Local,type Params} from '@/components/local-pages';
export const generateStaticParams=()=>paths('zh');
export const generateMetadata=(props:Params)=>meta('zh',props);
export default function Page(props:Params){return <Local lang="zh" {...props}/>}
