'use client';
import { useEffect, useState } from 'react';
import { countdownParts } from '@/lib/core';
import { useMission } from '@/stores/mission';
export function Countdown(){const target=useMission(s=>s.preferences.releaseDate);const [now,setNow]=useState<Date|null>(null);useEffect(()=>{const initial=setTimeout(()=>setNow(new Date()),0);const timer=setInterval(()=>setNow(new Date()),1000);return()=>{clearTimeout(initial);clearInterval(timer)}},[]);const parts=countdownParts(target,now??new Date('2026-12-03T00:00:00Z'));if(parts.released)return <div className="countdown"><strong>THE DAY HAS ARRIVED</strong></div>;return <div className="countdown" aria-label={`${parts.days} days ${parts.hours} hours ${parts.minutes} minutes ${parts.seconds} seconds until the configured release`}>
 {([['DAYS',parts.days],['HOURS',parts.hours],['MINUTES',parts.minutes],['SECONDS',parts.seconds]] as const).map(([label,value],index)=><div key={label} style={{display:'flex',gap:8}}>{index>0&&<span className="countdown-sep">:</span>}<div className="countdown-item"><strong>{String(value).padStart(2,'0')}</strong><small>{label}</small></div></div>)}
 </div>}
