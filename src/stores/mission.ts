'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { defaultPreferences, importState } from '@/lib/core';
import type { Entry, PersistedState, Preferences, WatchSchedule, WatchStatus } from '@/types';

interface MissionStore extends PersistedState {
  hydrated: boolean;
  setHydrated: (value:boolean)=>void;
  setEntry: (slug:string,update:Partial<Entry>)=>void;
  setStatus: (slug:string,status:WatchStatus)=>void;
  toggleEpisode: (slug:string,episodeId:string,total:number)=>void;
  setPreference: <K extends keyof Preferences>(key:K,value:Preferences[K])=>void;
  toggleFavoriteTheme: (id:string)=>void;
  setSchedule: (schedule:WatchSchedule|null)=>void;
  importData: (raw:string)=>void;
  reset: ()=>void;
}
export const useMission = create<MissionStore>()(persist((set,get)=>({
  version:2,entries:{},preferences:defaultPreferences,schedule:null,hydrated:false,
  setHydrated:(hydrated)=>set({hydrated}),
  setEntry:(slug,update)=>set(state=>({entries:{...state.entries,[slug]:{...(state.entries[slug]??{status:'not-started'}),...update}}})),
  setStatus:(slug,status)=>get().setEntry(slug,{status,completedAt:status==='completed'?new Date().toISOString():undefined}),
  toggleEpisode:(slug,episodeId,total)=>set(state=>{
    const previous=state.entries[slug]??{status:'not-started'};
    const current=previous.completedEpisodes??[];
    const completedEpisodes=current.includes(episodeId)?current.filter(id=>id!==episodeId):[...current,episodeId];
    const status:WatchStatus=completedEpisodes.length===0?'not-started':completedEpisodes.length>=total?'completed':'in-progress';
    return {entries:{...state.entries,[slug]:{...previous,completedEpisodes,status,completedAt:status==='completed'?new Date().toISOString():undefined}}};
  }),
  setPreference:(key,value)=>set(state=>({preferences:{...state.preferences,[key]:value}})),
  toggleFavoriteTheme:(id)=>set(state=>({preferences:{...state.preferences,favoriteThemes:state.preferences.favoriteThemes.includes(id)?state.preferences.favoriteThemes.filter(x=>x!==id):[...state.preferences.favoriteThemes,id]}})),
  setSchedule:(schedule)=>set({schedule}),
  importData:(raw)=>{const imported=importState(raw);set(imported);},
  reset:()=>set({version:2,entries:{},preferences:defaultPreferences,schedule:null})
}),{name:'doomsday-protocol-v1',version:2,storage:createJSONStorage(()=>localStorage),migrate:(persisted)=>{const old=persisted as Partial<PersistedState>;return {...old,version:2,preferences:{...defaultPreferences,...old.preferences}} as MissionStore},partialize:(state)=>({version:state.version,entries:state.entries,preferences:state.preferences,schedule:state.schedule}),onRehydrateStorage:()=>state=>state?.setHydrated(true)}));
