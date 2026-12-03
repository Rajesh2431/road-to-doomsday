export type Priority = 'essential' | 'high' | 'recommended' | 'optional';
export type WatchStatus = 'not-started' | 'in-progress' | 'completed' | 'rewatch-planned' | 'skipped';
export type SpoilerMode = 'strict' | 'unwatched' | 'all';
export type GraphicsPreset = 'performance' | 'balanced' | 'cinematic';
export type UniverseId = 'mcu' | 'fox' | 'fantastic-four' | 'deadpool' | 'tva' | 'other';
export interface Episode { id: string; number: number; title: string; runtime: number }
export interface Season { number: number; episodes: Episode[] }
export interface Title {
  slug: string; name: string; year: number; kind: 'movie' | 'series'; phase: number;
  universe: UniverseId; priority: Priority; runtime: number; relevance: string;
  characters: string[]; seasons?: Season[]; dependencies?: string[]; tmdbId?: number;
  synopsis: string; color: string; spoilerSummary?: string; postCredits?: boolean;
}
export interface Character { slug: string; name: string; alias: string; universe: UniverseId; actor?: string; role: string; status: 'confirmed' | 'context' | 'unconfirmed'; powers: string[]; related: string[]; bio: string }
export interface TimelineEvent { id: string; year: string; title: string; universe: UniverseId; summary: string; titleSlug?: string; certainty: 'on-screen' | 'editorial' | 'unresolved' }
export interface Entry { status: WatchStatus; rating?: number; favorite?: boolean; watchLater?: boolean; notes?: string; completedEpisodes?: string[]; completedAt?: string }
export interface ScheduleItem { slug: string; episodeId?: string; minutes: number }
export interface ScheduleDay { date: string; capacity: number; items: ScheduleItem[] }
export interface WatchSchedule { createdAt: string; targetDate: string; days: ScheduleDay[]; unscheduled: ScheduleItem[]; mode: string; options?: {startDate:string;targetDate:string;weekdayMinutes:number;weekendMinutes:number;includeSeries:boolean;includeOptional:boolean;allowMultiple:boolean;order:'recommended'|'release';mode:string;rewatch?:boolean} }
export interface Preferences { theme: string; favoriteThemes: string[]; spoilerMode: SpoilerMode; graphics: GraphicsPreset; sound: boolean; muted:boolean; ambient:boolean; volume: number; effectsVolume:number; ambientVolume:number; introSeen: boolean; releaseDate: string; region: string; themeRotation: boolean }
export interface PersistedState { version: 2; entries: Record<string, Entry>; preferences: Preferences; schedule: WatchSchedule | null }
