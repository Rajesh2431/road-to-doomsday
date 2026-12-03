import type { MetadataRoute } from 'next';
import { titles } from '@/data/titles';
import { characters } from '@/data/characters';
import { getSiteUrl } from '@/lib/site-url';
export default function sitemap():MetadataRoute.Sitemap {const base=getSiteUrl();return ['','watchlist','schedule','timeline','characters','universes','concepts','doctor-doom','trailers','progress','themes','settings','about',...titles.map(x=>`movies/${x.slug}`),...characters.map(x=>`characters/${x.slug}`)].map(path=>({url:`${base}/${path}`,changeFrequency:'weekly',priority:path===''?1:.6}))}
