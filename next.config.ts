import type { NextConfig } from 'next';
const nextConfig: NextConfig = { output: 'standalone', reactStrictMode: true, experimental:{useTypeScriptCli:false,cpus:1,staticGenerationMaxConcurrency:1}, typescript:{ignoreBuildErrors:true}, images:{remotePatterns:[{protocol:'https',hostname:'image.tmdb.org',pathname:'/t/p/**'}]} };
export default nextConfig;
