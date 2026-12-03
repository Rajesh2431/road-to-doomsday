'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Settings2 } from 'lucide-react';
import { useMission } from '@/stores/mission';
import { getTheme, themes } from '@/data/themes';
import { titles } from '@/data/titles';
import { calculateProgress } from '@/lib/core';

const links=[['/','Command'],['/watchlist','Watchlist'],['/schedule','Schedule'],['/timeline','Timeline'],['/characters','Characters'],['/universes','Universes'],['/concepts','Field Guide'],['/doctor-doom','Doom Dossier'],['/trailers','Trailers'],['/progress','Progress'],['/themes','Themes']];
export function Shell({children}:{children:React.ReactNode}) {
  const pathname=usePathname(); const [open,setOpen]=useState(false);
  const themeId=useMission(s=>s.preferences.theme); const entries=useMission(s=>s.entries); const hydrated=useMission(s=>s.hydrated); const rotation=useMission(s=>s.preferences.themeRotation);const graphics=useMission(s=>s.preferences.graphics);const sound=useMission(s=>s.preferences.sound);const muted=useMission(s=>s.preferences.muted);const ambient=useMission(s=>s.preferences.ambient);const volume=useMission(s=>s.preferences.volume);const effectsVolume=useMission(s=>s.preferences.effectsVolume);const ambientVolume=useMission(s=>s.preferences.ambientVolume);const setPreference=useMission(s=>s.setPreference);const [updateAvailable,setUpdateAvailable]=useState(false);
  const theme=getTheme(themeId); const progress=calculateProgress(titles,entries);
  useEffect(()=>{document.documentElement.dataset.theme=theme.id;document.documentElement.dataset.texture=theme.texture;document.documentElement.dataset.shape=theme.shape;document.documentElement.dataset.font=theme.font;for(const [key,value] of Object.entries({base:theme.base,surface:theme.surface,surface2:theme.surface2,text:theme.text,muted:theme.muted,accent:theme.accent,accent2:theme.accent2,line:theme.line})) document.documentElement.style.setProperty(`--${key}`,value);},[theme]);
  useEffect(()=>{document.documentElement.dataset.graphics=graphics},[graphics]);
  useEffect(()=>{if(!rotation)return;const timer=setInterval(()=>{const current=useMission.getState().preferences.theme;const index=themes.findIndex(item=>item.id===current);setPreference('theme',themes[(index+1)%themes.length].id)},60000);return()=>clearInterval(timer)},[rotation,setPreference]);
  useEffect(()=>{if(!('serviceWorker'in navigator))return;navigator.serviceWorker.register('/sw.js').then(registration=>{registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)setUpdateAvailable(true)})})}).catch(()=>{})},[]);
  useEffect(()=>{if(!sound||muted)return;let context:AudioContext|null=null,ambientOsc:OscillatorNode|null=null;const play=(event:MouseEvent)=>{try{context??=new AudioContext();if(ambient&&!ambientOsc){const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='sine';oscillator.frequency.value=68;gain.gain.value=volume*ambientVolume*.008;oscillator.connect(gain);gain.connect(context.destination);oscillator.start();ambientOsc=oscillator}if(!(event.target as HTMLElement).closest('button,.button,.button-outline'))return;const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='sine';oscillator.frequency.setValueAtTime(460,context.currentTime);oscillator.frequency.exponentialRampToValueAtTime(690,context.currentTime+.07);gain.gain.setValueAtTime(Math.max(.001,volume*effectsVolume*.05),context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.12);oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.12)}catch{}};document.addEventListener('click',play);return()=>{document.removeEventListener('click',play);ambientOsc?.stop();context?.close()}},[sound,muted,ambient,volume,effectsVolume,ambientVolume]);
  return <div className="site-frame">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Doomsday Protocol home"><span className="brand-mark">◈</span><span><strong>DOOMSDAY</strong><small>PROTOCOL // FAN PROJECT</small></span></Link>
      <nav className="desktop-nav" aria-label="Primary navigation">{links.slice(0,6).map(([href,label])=><Link key={href} href={href} className={pathname===href?'active':''}>{label}</Link>)}</nav>
      <div className="top-actions"><Link className="theme-indicator" href="/themes"><span className="signal-dot"/>{theme.name}</Link><Link className="icon-link" href="/settings" aria-label="Settings"><Settings2 size={18}/></Link><button className="menu-toggle" onClick={()=>setOpen(x=>!x)} aria-expanded={open} aria-label={open?'Close menu':'Open menu'}>{open?<X/>:<Menu/>}</button></div>
    </header>
    <div className="subbar"><span>MISSION STATUS <b>{hydrated?`${progress.percent}% COMPLETE`:'SYNCING LOCAL DATA'}</b></span><div className="subbar-line"><i style={{width:`${progress.percent}%`}}/></div><span>UNOFFICIAL FAN EXPERIENCE <b>EST. 2026</b></span></div>
    {open&&<nav className="mobile-menu" aria-label="Mobile navigation">{links.map(([href,label])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}<ArrowUpRight size={16}/></Link>)}<Link href="/settings" onClick={()=>setOpen(false)}>Settings</Link><Link href="/about" onClick={()=>setOpen(false)}>About & sources</Link></nav>}
    {updateAvailable&&<div className="update-banner" role="status">New mission files are ready. <button onClick={()=>window.location.reload()}>UPDATE NOW</button></div>}
    <main id="main">{children}</main>
    <footer className="footer"><div className="footer-mark">◈</div><p><strong>EVERY UNIVERSE. EVERY HERO. ONE DOOM.</strong><br/>An unofficial fan project. Editorial watch order, not an official Marvel recommendation.</p><div><Link href="/about">Sources & disclaimer</Link><Link href="/settings">Preferences</Link><Link href="/themes">Change theme</Link></div></footer>
  </div>;
}
