'use client';
export default function Error({reset}:{reset:()=>void}){return <section className="empty-page"><span className="eyebrow">TEMPORAL ANOMALY</span><h1>Signal interrupted.</h1><p>Your local progress is safe. Retry this view.</p><button className="button" onClick={reset}>Retry</button></section>}
