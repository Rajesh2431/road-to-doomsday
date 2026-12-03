import type { Metadata, Viewport } from 'next';
import { Shell } from '@/components/navigation/shell';
import { getSiteUrl } from '@/lib/site-url';
import './globals.css';
const siteUrl=getSiteUrl();
export const metadata:Metadata={metadataBase:new URL(siteUrl),title:{default:'Doomsday Protocol | Road to Doomsday',template:'%s | Doomsday Protocol'},description:'An unofficial cinematic watch mission for Avengers: Doomsday. Track films and episodes, explore the multiverse, and build your viewing schedule.',applicationName:'Doomsday Protocol',manifest:'/manifest.webmanifest',icons:{icon:'/assets/icon.svg',apple:'/assets/icon-192.png'},openGraph:{title:'Doomsday Protocol',description:'Every universe. Every hero. One Doom.',type:'website',images:['/assets/og.svg']},robots:{index:true,follow:true}};
export const viewport:Viewport={themeColor:'#050907',width:'device-width',initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body><Shell>{children}</Shell></body></html>}
