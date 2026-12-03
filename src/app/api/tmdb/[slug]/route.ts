import { NextResponse } from 'next/server';
import { titleBySlug } from '@/data/titles';
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params,title=titleBySlug[slug];
  if(!title?.tmdbId)return NextResponse.json({available:false,reason:'No metadata ID for this title'},{status:404});
  const token=process.env.TMDB_READ_ACCESS_TOKEN,key=process.env.TMDB_API_KEY;
  if(!token&&!key)return NextResponse.json({available:false,reason:'TMDB credentials not configured'},{status:503,headers:{'Cache-Control':'no-store'}});
  const type=title.kind==='series'?'tv':'movie';
  const url=new URL(`https://api.themoviedb.org/3/${type}/${title.tmdbId}`);
  url.searchParams.set('language','en-US');
  if(!token&&key)url.searchParams.set('api_key',key);
  try {
    const response=await fetch(url,{headers:token?{Authorization:`Bearer ${token}`}:{},next:{revalidate:86400},signal:AbortSignal.timeout(7000)});
    if(response.status===429)return NextResponse.json({available:false,reason:'TMDB rate limit reached'},{status:429,headers:{'Retry-After':response.headers.get('Retry-After')??'60'}});
    if(!response.ok)return NextResponse.json({available:false,reason:'TMDB unavailable'},{status:502});
    const data=await response.json() as {poster_path?:string|null;backdrop_path?:string|null;runtime?:number;episode_run_time?:number[];release_date?:string;first_air_date?:string;name?:string;title?:string};
    return NextResponse.json({available:true,posterUrl:data.poster_path?`https://image.tmdb.org/t/p/w500${data.poster_path}`:null,backdropUrl:data.backdrop_path?`https://image.tmdb.org/t/p/w1280${data.backdrop_path}`:null,runtime:data.runtime??data.episode_run_time?.[0]??null,releaseDate:data.release_date??data.first_air_date??null,source:'TMDB'},{headers:{'Cache-Control':'public, max-age=3600, stale-while-revalidate=86400'}});
  } catch {return NextResponse.json({available:false,reason:'Metadata network unavailable'},{status:503})}
}
