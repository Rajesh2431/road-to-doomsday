import { describe, expect, it } from 'vitest';
import { titles } from '@/data/titles';
import { achievementsFor, calculateProgress, countdownParts, filterTitles, generateSchedule, getNextEpisode, importState, isSpoilerVisible } from '@/lib/core';
import type { PersistedState } from '@/types';

const empty: PersistedState = {version:2,entries:{},preferences:{theme:'doom',favoriteThemes:[],spoilerMode:'unwatched',graphics:'balanced',sound:false,muted:false,ambient:false,volume:0.5,effectsVolume:0.5,ambientVolume:0.25,introSeen:false,releaseDate:'2026-12-18T00:00:00-05:00',region:'US',themeRotation:false},schedule:null};
describe('mission calculations', () => {
  it('counts completed titles and episodes without double counting', () => {
    const state={...empty,entries:{'iron-man':{status:'completed' as const},wandavision:{status:'in-progress' as const,completedEpisodes:['wandavision-e1','wandavision-e2']}}};
    const result=calculateProgress(titles,state.entries);
    expect(result.completedTitles).toBe(1);
    expect(result.completedEpisodes).toBe(2);
    expect(result.watchedMinutes).toBeGreaterThan(126);
    expect(result.percent).toBeGreaterThan(0);
  });
  it('clamps countdown at release and respects time zones', () => {
    expect(countdownParts('2026-12-18T00:00:00-05:00',new Date('2026-12-18T04:00:00Z')).hours).toBe(1);
    expect(countdownParts('2026-12-18T00:00:00-05:00',new Date('2026-12-18T06:00:00Z')).released).toBe(true);
  });
  it('filters by title, character, status and time', () => {
    const result=filterTitles(titles,{query:'loki',status:'not-started',maxMinutes:310},empty.entries);
    expect(result.map(x=>x.slug)).toContain('loki-season-1');
    expect(filterTitles(titles,{query:'wolverine'},empty.entries).some(x=>x.slug==='deadpool-wolverine')).toBe(true);
  });
  it('finds the next unfinished episode', () => {
    const show=titles.find(x=>x.slug==='loki-season-1')!;
    expect(getNextEpisode(show,['loki-season-1-e1'])?.number).toBe(2);
  });
  it('unlocks achievements only from actual progress', () => {
    expect(achievementsFor(titles,empty.entries)).not.toContain('Doomsday Ready');
    const entries=Object.fromEntries(titles.map(x=>[x.slug,{status:'completed' as const}]));
    expect(achievementsFor(titles,entries)).toContain('Doomsday Ready');
  });
  it('hides unwatched spoilers and never reveals strict spoilers automatically', () => {
    expect(isSpoilerVisible('unwatched','not-started',false)).toBe(false);
    expect(isSpoilerVisible('unwatched','completed',false)).toBe(true);
    expect(isSpoilerVisible('strict','completed',false)).toBe(false);
    expect(isSpoilerVisible('strict','not-started',true)).toBe(true);
  });
});
describe('schedule and import', () => {
  it('never exceeds daily budgets and reports what cannot fit', () => {
    const plan=generateSchedule(titles.slice(0,4),{}, {startDate:'2026-12-01',targetDate:'2026-12-02',weekdayMinutes:60,weekendMinutes:60,includeSeries:true,includeOptional:true,allowMultiple:true,order:'recommended',mode:'custom'});
    expect(plan.days.every(day=>day.items.reduce((sum,item)=>sum+item.minutes,0)<=day.capacity)).toBe(true);
    expect(plan.unscheduled.length).toBeGreaterThan(0);
  });
  it('skips completed titles and splits a series into episodes', () => {
    const plan=generateSchedule(titles.filter(x=>['iron-man','loki-season-1'].includes(x.slug)),{'iron-man':{status:'completed'}},{startDate:'2026-12-01',targetDate:'2026-12-15',weekdayMinutes:120,weekendMinutes:120,includeSeries:true,includeOptional:true,allowMultiple:true,order:'recommended',mode:'custom'});
    expect(plan.days.flatMap(x=>x.items).some(x=>x.slug==='iron-man')).toBe(false);
    expect(plan.days.flatMap(x=>x.items).some(x=>x.episodeId==='loki-season-1-e1')).toBe(true);
  });
  it('keeps required story beats before their dependent titles', () => {
    const subset=titles.filter(x=>['the-avengers','avengers-infinity-war','avengers-endgame','x-men-first-class','x-men-days-of-future-past'].includes(x.slug));
    const plan=generateSchedule(subset,{}, {startDate:'2026-12-01',targetDate:'2026-12-12',weekdayMinutes:240,weekendMinutes:240,includeSeries:true,includeOptional:true,allowMultiple:true,order:'recommended',mode:'custom'});
    const order=plan.days.flatMap(day=>day.items.map(item=>item.slug));
    expect(order.indexOf('the-avengers')).toBeLessThan(order.indexOf('avengers-infinity-war'));
    expect(order.indexOf('avengers-infinity-war')).toBeLessThan(order.indexOf('avengers-endgame'));
    expect(order.indexOf('x-men-first-class')).toBeLessThan(order.indexOf('x-men-days-of-future-past'));
  });
  it('rejects malformed imports and migrates valid legacy state', () => {
    expect(() => importState('{"foo":1}')).toThrow();
    expect(importState(JSON.stringify({...empty,version:1,preferences:{...empty.preferences,effectsVolume:undefined}})).preferences.effectsVolume).toBe(0.5);
    expect(importState(JSON.stringify(empty)).version).toBe(2);
  });
});
