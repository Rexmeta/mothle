import {meta,paths,Local,type Params} from '@/components/local-pages';
export const generateStaticParams=()=>paths('ko');
export const generateMetadata=(props:Params)=>meta('ko',props);
export default function Page(props:Params){return <Local lang="ko" {...props}/>}
