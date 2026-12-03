import type { Entry, PersistedState, Priority, ScheduleItem, SpoilerMode, Title, WatchSchedule, WatchStatus } from '@/types';

export function getNextEpisode(title: Title, completed: string[] = []) {
  return title.seasons?.flatMap(season => season.episodes).find(episode => !completed.includes(episode.id));
}
export function remainingMinutes(title: Title, entry?: Entry) {
  if (entry?.status === 'completed') return 0;
  if (title.kind === 'series' && title.seasons) return title.seasons.flatMap(season => season.episodes).filter(episode => !entry?.completedEpisodes?.includes(episode.id)).reduce((sum,episode) => sum+episode.runtime,0);
  return title.runtime;
}
export function calculateProgress(titles: Title[], entries: Record<string,Entry>) {
  const totalMinutes=titles.reduce((sum,title)=>sum+title.runtime,0);
  const remaining=titles.reduce((sum,title)=>sum+remainingMinutes(title,entries[title.slug]),0);
  const completedTitles=titles.filter(title=>entries[title.slug]?.status==='completed').length;
  const completedEpisodes=titles.reduce((sum,title)=>sum+(entries[title.slug]?.completedEpisodes?.length ?? 0),0);
  const essential=titles.filter(title=>title.priority==='essential');
  return {totalTitles:titles.length,completedTitles,completedEpisodes,watchedMinutes:totalMinutes-remaining,remainingMinutes:remaining,percent:totalMinutes ? Math.round((totalMinutes-remaining)/totalMinutes*100):0,essentialCompleted:essential.filter(title=>entries[title.slug]?.status==='completed').length,essentialTotal:essential.length};
}
export function countdownParts(target: string, now = new Date()) {
  const diff=Math.max(0,new Date(target).getTime()-now.getTime());
  if (Number.isNaN(diff)) return {days:0,hours:0,minutes:0,seconds:0,released:true};
  const seconds=Math.floor(diff/1000);
  return {days:Math.floor(seconds/86400),hours:Math.floor(seconds%86400/3600),minutes:Math.floor(seconds%3600/60),seconds:seconds%60,released:diff===0};
}
export interface FilterOptions { query?:string; universe?:string; priority?:string; status?:string; kind?:string; year?:string; maxMinutes?:number; sort?:string }
const rank: Record<Priority,number> = {essential:0,high:1,recommended:2,optional:3};
export function filterTitles(titles: Title[], options: FilterOptions, entries: Record<string,Entry>) {
  const query=options.query?.trim().toLowerCase();
  const filtered=titles.filter(title=>{
    if (query && ![title.name,...title.characters].some(value=>value.toLowerCase().includes(query))) return false;
    if (options.universe && options.universe!=='all' && title.universe!==options.universe) return false;
    if (options.priority && options.priority!=='all' && title.priority!==options.priority) return false;
    if (options.status && options.status!=='all' && (entries[title.slug]?.status ?? 'not-started')!==options.status) return false;
    if (options.kind && options.kind!=='all' && title.kind!==options.kind) return false;
    if (options.year && options.year!=='all' && title.year!==Number(options.year)) return false;
    if (options.maxMinutes && remainingMinutes(title,entries[title.slug])>options.maxMinutes) return false;
    return true;
  });
  return filtered.sort((a,b)=>{
    switch(options.sort) {
      case 'release': return a.year-b.year;
      case 'runtime': return a.runtime-b.runtime;
      case 'priority': return rank[a.priority]-rank[b.priority];
      case 'rating': return (entries[b.slug]?.rating??0)-(entries[a.slug]?.rating??0);
      case 'status': return (entries[a.slug]?.status??'not-started').localeCompare(entries[b.slug]?.status??'not-started');
      default: return a.phase-b.phase || rank[a.priority]-rank[b.priority];
    }
  });
}
export function isSpoilerVisible(mode:SpoilerMode,status:WatchStatus,revealed=false) { return revealed || mode==='all' || (mode==='unwatched' && status==='completed'); }
export function achievementsFor(titles:Title[],entries:Record<string,Entry>) {
  const complete=(slug:string)=>entries[slug]?.status==='completed';
  const set:string[]=[];
  if (['the-avengers','avengers-age-of-ultron','avengers-infinity-war','avengers-endgame'].every(complete)) set.push('Avengers Assembled');
  if (titles.filter(x=>x.universe==='fox' && complete(x.slug)).length>=4) set.push('Mutant Awakening');
  if (complete('doctor-strange') && complete('doctor-strange-in-the-multiverse-of-madness')) set.push('Master of Mystic Arts');
  if (complete('loki-season-1') && complete('loki-season-2')) set.push('Sacred Timeline Protected');
  if (complete('the-fantastic-four-first-steps')) set.push('Fantastic Four Ready');
  if (complete('avengers-infinity-war') && complete('avengers-endgame')) set.push('Infinity Saga Survivor');
  if (complete('deadpool-wolverine') && complete('doctor-strange-in-the-multiverse-of-madness')) set.push('Multiverse Explorer');
  if (titles.every(x=>complete(x.slug))) set.push('Doomsday Ready');
  return set;
}
export interface ScheduleOptions { startDate:string; targetDate:string; weekdayMinutes:number; weekendMinutes:number; includeSeries:boolean; includeOptional:boolean; allowMultiple:boolean; order:'recommended'|'release'; mode:string; rewatch?:boolean }
export function generateSchedule(titles:Title[],entries:Record<string,Entry>,options:ScheduleOptions):WatchSchedule {
  const eligible=titles.filter(title=>(options.includeSeries || title.kind==='movie') && (options.includeOptional || title.priority!=='optional') && (options.rewatch || entries[title.slug]?.status!=='completed'));
  const pending=[...eligible].sort((a,b)=>options.order==='release' ? a.year-b.year : rank[a.priority]-rank[b.priority] || a.phase-b.phase);
  const ordered:Title[]=[];
  while(pending.length){const index=pending.findIndex(title=>!(title.dependencies??[]).some(dep=>pending.some(candidate=>candidate.slug===dep)));ordered.push(pending.splice(index<0?0:index,1)[0])}
  const queue:ScheduleItem[]=ordered.flatMap(title=>title.kind==='series' ? (title.seasons?.flatMap(season=>season.episodes).filter(episode=>options.rewatch || !entries[title.slug]?.completedEpisodes?.includes(episode.id)).map(episode=>({slug:title.slug,episodeId:episode.id,minutes:episode.runtime})) ?? []) : [{slug:title.slug,minutes:title.runtime}]);
  const days:WatchSchedule['days']=[];
  const start=new Date(`${options.startDate}T12:00:00Z`), end=new Date(`${options.targetDate}T12:00:00Z`);
  if (Number.isFinite(start.getTime()) && Number.isFinite(end.getTime())) for (let date=new Date(start);date<=end && days.length<370;date.setUTCDate(date.getUTCDate()+1)) {
    const weekday=date.getUTCDay(); const capacity=Math.max(0,weekday===0||weekday===6?options.weekendMinutes:options.weekdayMinutes);
    const day={date:date.toISOString().slice(0,10),capacity,items:[] as ScheduleItem[]};
    while(queue.length && (options.allowMultiple || day.items.length===0)) {
      const available=capacity-day.items.reduce((sum,item)=>sum+item.minutes,0);
      const index=queue.findIndex(item=>item.minutes<=available && !(titles.find(title=>title.slug===item.slug)?.dependencies??[]).some(dep=>queue.some(other=>other.slug===dep)) && (!item.episodeId || !queue.some(other=>other.slug===item.slug && other.episodeId && Number(other.episodeId.split('-e').at(-1))<Number(item.episodeId!.split('-e').at(-1)))));
      if (index<0) break;
      day.items.push(queue.splice(index,1)[0]);
    }
    days.push(day);
  }
  return {createdAt:new Date().toISOString(),targetDate:options.targetDate,days,unscheduled:queue,mode:options.mode,options};
}
export function importState(raw:string):PersistedState {
  const value:unknown=JSON.parse(raw);
  if (!value || typeof value!=='object') throw new Error('Invalid progress file');
  const state=value as Partial<PersistedState>;
  if (![1,2].includes(Number(state.version)) || !state.entries || typeof state.entries!=='object' || !state.preferences || typeof state.preferences.theme!=='string') throw new Error('Unsupported or invalid progress file');
  for (const entry of Object.values(state.entries)) if (!entry || !['not-started','in-progress','completed','rewatch-planned','skipped'].includes(entry.status) || (entry.rating!==undefined && (!Number.isInteger(entry.rating)||entry.rating<1||entry.rating>5)) || (entry.completedEpisodes!==undefined && (!Array.isArray(entry.completedEpisodes)||!entry.completedEpisodes.every(id=>typeof id==='string')))) throw new Error('Invalid watch entry');
  if (!['strict','unwatched','all'].includes(state.preferences.spoilerMode)) throw new Error('Invalid spoiler setting');
  return {version:2,entries:state.entries,preferences:{...defaultPreferences,...state.preferences},schedule:state.schedule??null};
}
export const defaultPreferences:PersistedState['preferences']={theme:'doom',favoriteThemes:[],spoilerMode:'unwatched',graphics:'balanced',sound:false,muted:false,ambient:false,volume:0.5,effectsVolume:0.5,ambientVolume:0.25,introSeen:false,releaseDate:'2026-12-18T00:00:00-05:00',region:'US',themeRotation:false};
