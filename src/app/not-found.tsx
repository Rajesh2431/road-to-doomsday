import Link from 'next/link';
export default function NotFound(){return <section className="empty-page"><span className="eyebrow">SIGNAL LOST // 404</span><h1>Timeline not found.</h1><p>This route may have branched away. Return to the mission console.</p><Link className="button" href="/">Return to command</Link></section>}
