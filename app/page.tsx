"use client";

import { FormEvent, useState } from "react";

type Competitor = { name: string; url: string; snippet: string; source: string; rank: number };
type Analysis = {
  business: string; website: string; title: string; description: string;
  keywords: string[]; competitors: Competitor[]; researchedAt: string; note: string;
};

export default function Home() {
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setAnalysis(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: website })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Analysis failed. Please try again.");
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't analyze that website.");
    } finally { setLoading(false); }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Foundable home"><span className="brand-icon">f</span><span>foundable<small>COMPETITOR INTELLIGENCE</small></span></a>
        <div className="top-label"><i /> MARKET DISCOVERY</div>
      </header>

      <section className="hero">
        <div className="eyebrow"><span /> KNOW YOUR MARKET</div>
        <h1>See who you're<br /><em>really competing with.</em></h1>
        <p className="hero-copy">Enter your website. Foundable reviews its public positioning and discovers ten businesses competing for the same customers.</p>
        <form className="url-form" onSubmit={analyze}>
          <div className="input-wrap"><span className="globe">◎</span><input type="text" value={website} onChange={e => setWebsite(e.target.value)} placeholder="Enter your website URL" aria-label="Website URL" required /></div>
          <button type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Analyzing</> : <>Find my competitors <span>→</span></>}</button>
        </form>
        <div className="privacy-note"><span>⌁</span> Public website information only. No account required.</div>
        {error && <div className="error-box" role="alert">{error}</div>}
      </section>

      {loading && <section className="loading-panel"><div className="loading-orb"><span /></div><div><strong>Mapping your competitive landscape</strong><p>Reading your website and searching public web results. This can take a few seconds.</p></div></section>}

      {analysis && <section className="results" aria-live="polite">
        <div className="results-head"><div><div className="eyebrow">YOUR MARKET SNAPSHOT</div><h2>Competitors for <em>{analysis.business}</em></h2><p>Based on your website and current public search results.</p></div><span className="result-count">{analysis.competitors.length}<small>FOUND</small></span></div>
        <div className="site-summary"><div className="site-mark">↗</div><div className="site-copy"><span>ANALYZED WEBSITE</span><strong>{analysis.title || analysis.business}</strong><a href={analysis.website} target="_blank" rel="noreferrer">{analysis.website} ↗</a>{analysis.description && <p>{analysis.description}</p>}</div><span className="live-tag"><i /> REVIEWED</span></div>
        <div className="list-heading"><div><h3>Top competitor matches</h3><p>Ordered by discovery relevance—not market share.</p></div><span>RANK <b>01—10</b></span></div>
        {analysis.competitors.length ? <div className="competitor-list">{analysis.competitors.map((item) => {
          let domain = "";
          try { domain = new URL(item.url).hostname.replace(/^www\./, ""); } catch {}
          return <article className="competitor" key={item.url}>
            <div className="rank-number">{String(item.rank).padStart(2, "0")}</div>
            <div className="competitor-main"><div className="competitor-title"><strong>{item.name}</strong><span>{domain}</span></div><p>{item.snippet || "Found in public web search results related to this market."}</p></div>
            <a className="visit-link" href={item.url} target="_blank" rel="noreferrer" aria-label={`Visit ${domain}`}>↗</a>
          </article>;
        })}</div> : <div className="empty-state">We couldn't find enough direct matches from the first search. Try a homepage with a clearer description of your product or service.</div>}
        <div className="research-note"><span>ⓘ</span><p>{analysis.note}</p></div>
        <div className="results-foot"><span>RESEARCHED {new Date(analysis.researchedAt).toLocaleString()}</span><button onClick={() => {setAnalysis(null);setWebsite("");window.scrollTo({top:0,behavior:"smooth"});}}>Analyze another website ↗</button></div>
      </section>}

      {!analysis && !loading && <section className="how"><div className="how-title">ONE INPUT. A CLEARER PICTURE.</div><div className="steps"><div><span>01</span><strong>Submit your website</strong><p>We read your public homepage and identify its positioning.</p></div><div><span>02</span><strong>Map your market</strong><p>We search for businesses offering related products and services.</p></div><div><span>03</span><strong>Meet your competitors</strong><p>Get a ranked discovery list with links to investigate further.</p></div></div></section>}

      <footer><span className="footer-brand">foundable<span>®</span></span><span>Clarity starts with knowing your competition.</span><span>INDEPENDENT PROTOTYPE</span></footer>
    </main>
  );
}
