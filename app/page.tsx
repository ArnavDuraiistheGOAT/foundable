"use client";

import { ChangeEvent, useMemo, useState } from "react";

type Tab = "overview" | "market" | "customers" | "website" | "reports";
type Review = { text: string; sentiment: "Positive" | "Neutral" | "Negative" };
const sampleReviews: Review[] = [
  { text: "The product is easy to use and support answered quickly.", sentiment: "Positive" },
  { text: "Pricing feels high for a small team, but the features are useful.", sentiment: "Negative" },
  { text: "Setup was simple. I would love better reporting options.", sentiment: "Positive" },
  { text: "The dashboard is confusing and takes too long to load.", sentiment: "Negative" },
  { text: "Does what we need. Nothing particularly special.", sentiment: "Neutral" },
  { text: "Great customer service and a smooth onboarding experience.", sentiment: "Positive" },
  { text: "We need integrations with more of the tools we already use.", sentiment: "Negative" },
  { text: "Good value and reliable so far.", sentiment: "Positive" },
  { text: "Some features are hard to discover.", sentiment: "Negative" },
  { text: "The latest update is helpful.", sentiment: "Positive" },
  { text: "Average experience. The documentation could be clearer.", sentiment: "Neutral" },
  { text: "Fast support, but the monthly plan is expensive.", sentiment: "Negative" }
];
const competitors = [
  { name: "Northstar", category: "All-in-one platform", price: "$29/mo", strength: "Simple onboarding", weakness: "Limited reporting", score: 82, color: "purple" },
  { name: "MetricFlow", category: "Analytics suite", price: "$49/mo", strength: "Deep analytics", weakness: "Steeper learning curve", score: 76, color: "blue" },
  { name: "Brightdesk", category: "Customer platform", price: "$19/mo", strength: "Affordable entry plan", weakness: "Fewer integrations", score: 71, color: "orange" },
  { name: "OrbitWorks", category: "Business operations", price: "$79/mo", strength: "Broad feature set", weakness: "Higher starting price", score: 68, color: "green" }
];
const nav: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "market", label: "Market & competitors", icon: "◎" },
  { id: "customers", label: "Customer insights", icon: "♡" },
  { id: "website", label: "Website review", icon: "⌘" },
  { id: "reports", label: "Reports", icon: "▤" }
];
const positiveWords = ["great", "easy", "helpful", "useful", "love", "excellent", "fast", "good", "smooth", "reliable", "simple", "best"];
const negativeWords = ["confusing", "expensive", "slow", "difficult", "poor", "bad", "issue", "problem", "limited", "hard", "missing", "high"];

function classify(text: string): Review["sentiment"] {
  const value = text.toLowerCase();
  const positive = positiveWords.filter((word) => value.includes(word)).length;
  const negative = negativeWords.filter((word) => value.includes(word)).length;
  if (positive > negative) return "Positive";
  if (negative > positive) return "Negative";
  return "Neutral";
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && text[i + 1] === '"' && quoted) { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("overview");
  const [reviews, setReviews] = useState<Review[]>(sampleReviews);
  const [sourceName, setSourceName] = useState("Sample customer feedback");
  const [website, setWebsite] = useState("https://yourbusiness.com");
  const [savedWebsite, setSavedWebsite] = useState("");
  const [businessName, setBusinessName] = useState("Acme Studio");
  const [industry, setIndustry] = useState("Software & services");
  const [showProfile, setShowProfile] = useState(false);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("You're viewing illustrative sample data. Upload your own feedback to personalize the insights.");
  const [reportReady, setReportReady] = useState(false);

  const counts = useMemo(() => ({
    positive: reviews.filter((r) => r.sentiment === "Positive").length,
    neutral: reviews.filter((r) => r.sentiment === "Neutral").length,
    negative: reviews.filter((r) => r.sentiment === "Negative").length
  }), [reviews]);
  const total = reviews.length;
  const positivePct = total ? Math.round(counts.positive / total * 100) : 0;
  const negativePct = total ? Math.round(counts.negative / total * 100) : 0;
  const filteredCompetitors = competitors.filter((item) => (item.name + " " + item.category).toLowerCase().includes(query.toLowerCase()));

  const themes = useMemo(() => {
    const all = reviews.map((r) => r.text.toLowerCase()).join(" ");
    const definitions = [
      { name: "Ease of use", words: ["easy", "simple", "confusing", "discover", "setup"], description: "Customers mention onboarding, navigation, and how quickly they can get started." },
      { name: "Pricing & value", words: ["price", "pricing", "expensive", "cost", "value", "monthly"], description: "Customers are weighing the cost against the features and value they receive." },
      { name: "Customer support", words: ["support", "service", "answered", "help"], description: "Support interactions are an important part of the customer experience." },
      { name: "Features & integrations", words: ["feature", "integration", "reporting", "tools", "options"], description: "Customers want more capabilities and better connections to their existing workflow." },
      { name: "Performance", words: ["slow", "load", "fast", "reliable"], description: "Speed and reliability influence how customers experience the product." }
    ];
    return definitions.map((item) => ({ ...item, mentions: item.words.reduce((sum, word) => sum + (all.match(new RegExp(word, "g")) || []).length, 0) })).sort((a, b) => b.mentions - a.mentions);
  }, [reviews]);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result || ""));
      if (rows.length < 2) { setNotice("That CSV looks empty. Please upload a file with a header and at least one feedback row."); return; }
      const headers = rows[0].map((h) => h.toLowerCase());
      let column = headers.findIndex((h) => /review|feedback|comment|message|response|text/.test(h));
      if (column < 0) column = 0;
      const imported = rows.slice(1).map((r) => r[column]).filter((value) => value && value.length > 2).map((text) => ({ text, sentiment: classify(text) }));
      if (!imported.length) { setNotice("No feedback text was found. Add a column named review, feedback, comment, message, or text."); return; }
      setReviews(imported);
      setSourceName(file.name);
      setNotice(`Analyzed ${imported.length} feedback entries from ${file.name}. Sentiment is estimated using a simple keyword model.`);
      setTab("customers");
      setReportReady(false);
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  const report = `# Business intelligence report — ${businessName}\n\nIndustry: ${industry}\nFeedback source: ${sourceName}\n\n## Customer sentiment\n- Positive: ${counts.positive} (${positivePct}%)\n- Neutral: ${counts.neutral}\n- Negative: ${counts.negative} (${negativePct}%)\n\n## Themes\n${themes.map((t) => `- ${t.name}: ${t.mentions} keyword mentions. ${t.description}`).join("\n")}\n\n## Competitor snapshot\n${competitors.map((c) => `- ${c.name} — ${c.category}; listed sample price ${c.price}; strength: ${c.strength}; watchout: ${c.weakness}.`).join("\n")}\n\n## Website review\n${savedWebsite ? `Website saved for a future audit: ${savedWebsite}. A live crawl has not been run.` : "No website URL submitted."}\n\n---\nGenerated by Foundable Business Intelligence prototype. Market and competitor examples are illustrative, not verified live research. Sentiment is a lightweight keyword estimate, not a trained model.`;

  function createReport() {
    setReportReady(true);
    downloadText(`${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-insights.md`, report);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">f</div><div><strong>foundable</strong><span>BUSINESS INTELLIGENCE</span></div></div>
        <div className="workspace-label">WORKSPACE</div>
        {nav.map((item) => <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        <div className="sidebar-bottom"><div className="avatar">A</div><div><strong>{businessName}</strong><span>Business workspace</span></div><button className="dots" onClick={() => setShowProfile(true)}>···</button></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> {nav.find((item) => item.id === tab)?.label}</div><div className="top-right"><span className="demo-pill"><i /> SAMPLE WORKSPACE</span><button className="profile" onClick={() => setShowProfile(true)}>A</button></div></header>
        <div className="content">
          <div className="page-head"><div><div className="eyebrow">BUSINESS INTELLIGENCE</div><h1>{tab === "overview" ? "Good morning." : nav.find((item) => item.id === tab)?.label}</h1><p>{tab === "overview" ? "A clearer picture of your business, customers, and market." : tab === "market" ? "Understand the competitive landscape and spot opportunities." : tab === "customers" ? "Turn customer feedback into themes you can act on." : tab === "website" ? "Review your website experience and track improvement opportunities." : "Bring your business insights together in one shareable report."}</p></div><button className="outline-button" onClick={() => setShowProfile(true)}>⚙ Business profile</button></div>
          <div className="notice"><span>ⓘ</span>{notice}</div>

          {tab === "overview" && <>
            <div className="welcome-panel"><div><span className="welcome-kicker">YOUR BUSINESS SNAPSHOT</span><h2>{businessName}</h2><p>{industry} <span>·</span> Your intelligence workspace</p><button className="welcome-link" onClick={() => setTab("reports")}>Explore business insights <b>→</b></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core">✳</div><div className="orbit-dot dot-one"/><div className="orbit-dot dot-two"/><div className="orbit-dot dot-three"/></div></div>
            <div className="section-heading"><div><h2>At a glance</h2><p>Signals from your current feedback dataset.</p></div><span className="updated">SOURCE: {sourceName}</span></div>
            <div className="metric-grid">
              <Metric label="Feedback analyzed" value={total.toLocaleString()} change="Customer voice" icon="♡" tone="lavender"/>
              <Metric label="Positive sentiment" value={`${positivePct}%`} change={`${counts.positive} positive entries`} icon="↗" tone="mint"/>
              <Metric label="Negative sentiment" value={`${negativePct}%`} change={`${counts.negative} entries to investigate`} icon="!" tone="peach"/>
              <Metric label="Competitors tracked" value="4" change="Illustrative market set" icon="◎" tone="blue"/>
            </div>
            <div className="overview-grid">
              <section className="panel sentiment-panel"><div className="panel-head"><div><h3>Customer sentiment</h3><p>Breakdown of the feedback you've analyzed</p></div><button className="subtle-link" onClick={() => setTab("customers")}>Details →</button></div><div className="sentiment-content"><div className="donut" style={{ background: `conic-gradient(#6e5ce6 0 ${total ? counts.positive / total * 100 : 0}%, #f0b36c ${total ? counts.positive / total * 100 : 0}% ${total ? (counts.positive + counts.neutral) / total * 100 : 0}%, #ed7c83 ${total ? (counts.positive + counts.neutral) / total * 100 : 0}% 100%)` }}><div><strong>{total}</strong><span>responses</span></div></div><div className="legend"><Legend color="purple" label="Positive" value={counts.positive}/><Legend color="gold" label="Neutral" value={counts.neutral}/><Legend color="coral" label="Negative" value={counts.negative}/></div></div></section>
              <section className="panel themes-panel"><div className="panel-head"><div><h3>What customers talk about</h3><p>Most mentioned feedback themes</p></div><button className="subtle-link" onClick={() => setTab("customers")}>Explore →</button></div><div className="theme-bars">{themes.slice(0, 4).map((theme, index) => <div className="theme-row" key={theme.name}><div><span>{theme.name}</span><b>{theme.mentions}</b></div><div className="bar-track"><i style={{ width: `${Math.max(5, theme.mentions / Math.max(themes[0]?.mentions || 1, 1) * 100)}%` }}/></div></div>)}</div></section>
            </div>
            <div className="bottom-callout"><div className="callout-icon">✧</div><div><strong>Make the data yours</strong><p>Upload a CSV of customer reviews or survey responses to replace the sample feedback with your own.</p></div><label className="upload-button">Upload feedback CSV<input type="file" accept=".csv,text/csv" onChange={handleUpload}/></label></div>
          </>}

          {tab === "market" && <>
            <div className="market-intro"><div><h2>Competitive landscape</h2><p>A starter comparison to show how market research will be organized. These companies and prices are fictional examples.</p></div><div className="market-count"><strong>04</strong><span>sample competitors</span></div></div>
            <div className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search competitors or categories..."/></div>
            <div className="competitor-grid">{filteredCompetitors.map((c, i) => <article className="competitor-card" key={c.name}><div className="competitor-top"><div className={`competitor-logo ${c.color}`}>{c.name.slice(0,1)}</div><span className="rank">0{i + 1}</span></div><h3>{c.name}</h3><span className="category">{c.category}</span><div className="price-line"><strong>{c.price}</strong><span>sample pricing</span></div><div className="comp-details"><div><span className="detail-label">STRENGTH</span><p>{c.strength}</p></div><div><span className="detail-label">WATCH OUT FOR</span><p>{c.weakness}</p></div></div><div className="score-line"><span>Illustrative fit score</span><b>{c.score}/100</b></div><div className="score-track"><i style={{width:`${c.score}%`}}/></div></article>)}</div>
            <div className="info-strip"><span>✧</span><div><strong>Turn this into live research</strong><p>A production version would collect public competitor information, cite its sources, record when each fact was checked, and flag uncertain or outdated data.</p></div></div>
          </>}

          {tab === "customers" && <>
            <div className="customer-toolbar"><div><h2>Voice of the customer</h2><p>{total} feedback entries · Source: {sourceName}</p></div><label className="upload-button">↑ Upload CSV<input type="file" accept=".csv,text/csv" onChange={handleUpload}/></label></div>
            <div className="metric-grid three"><Metric label="Positive" value={counts.positive} change={`${positivePct}% of feedback`} icon="↗" tone="mint"/><Metric label="Neutral" value={counts.neutral} change="Mixed or unclear signals" icon="—" tone="blue"/><Metric label="Negative" value={counts.negative} change={`${negativePct}% of feedback`} icon="!" tone="peach"/></div>
            <section className="panel customer-themes"><div className="panel-head"><div><h3>Key feedback themes</h3><p>Keyword-based topic grouping from the current dataset</p></div><span className="tiny-tag">AUTO-GROUPED</span></div>{themes.map((theme) => <div className="insight-row" key={theme.name}><div className="insight-count">{theme.mentions}</div><div className="insight-copy"><strong>{theme.name}</strong><p>{theme.description}</p></div><span className="mention-label">mentions</span></div>)}</section>
            <section className="panel feedback-panel"><div className="panel-head"><div><h3>Feedback explorer</h3><p>Individual entries with estimated sentiment</p></div></div><div className="feedback-list">{reviews.slice(0, 30).map((review, i) => <div className="feedback-row" key={i}><span className={`sentiment-dot ${review.sentiment.toLowerCase()}`}/><p>{review.text}</p><span className={`sentiment-label ${review.sentiment.toLowerCase()}`}>{review.sentiment}</span></div>)}</div></section>
            <p className="method-note">Method note: sentiment and themes use simple keyword matching in this prototype. They can misread sarcasm, context, and nuanced feedback; review the original comments before making decisions.</p>
          </>}

          {tab === "website" && <>
            <div className="website-card"><div className="website-icon">⌘</div><h2>Website experience review</h2><p>Save your business website to start an audit workflow. This prototype does not crawl websites yet, so it won't claim to have tested pages it hasn't visited.</p><form onSubmit={(e) => {e.preventDefault(); setSavedWebsite(website.trim()); setNotice("Website URL saved in this session. A live crawl and automated checks are not enabled yet.");}}><label htmlFor="website-url">Your website URL</label><div className="url-entry"><input id="website-url" type="url" required value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com"/><button className="primary-button">Save website</button></div></form>{savedWebsite && <div className="saved-url"><span>✓</span><div><strong>Website saved</strong><p>{savedWebsite}</p></div><span className="pending-tag">AUDIT NOT RUN</span></div>}</div>
            <div className="section-heading"><div><h2>What a full audit will cover</h2><p>Review areas for a future live website analyzer.</p></div></div><div className="audit-grid">{[{icon:"◉",title:"First impressions",desc:"Clarity of the homepage message, audience, and value proposition."},{icon:"↗",title:"Conversion journey",desc:"Calls to action, navigation, forms, and friction in key journeys."},{icon:"◷",title:"Performance",desc:"Page speed, loading behavior, and mobile responsiveness."},{icon:"◎",title:"Accessibility",desc:"Readable contrast, keyboard navigation, labels, and image descriptions."},{icon:"⌕",title:"Search visibility",desc:"Page titles, descriptions, heading structure, and crawlability."},{icon:"◇",title:"Trust & clarity",desc:"Contact details, policies, testimonials, and confidence signals."}].map((item) => <div className="audit-item" key={item.title}><span>{item.icon}</span><div><strong>{item.title}</strong><p>{item.desc}</p></div><i>Planned</i></div>)}</div>
          </>}

          {tab === "reports" && <>
            <div className="report-hero"><div className="report-symbol">▤</div><div><div className="eyebrow">EXECUTIVE SUMMARY</div><h2>Your business intelligence report</h2><p>Combine customer sentiment, recurring themes, competitor examples, and your website review status.</p></div><button className="primary-button" onClick={createReport}>↓ Export report</button></div>
            {reportReady && <div className="success-note">✓ Report exported. You can also regenerate it after importing new feedback.</div>}
            <div className="report-preview"><div className="preview-top"><span>FOUNDA﻿BLE / INSIGHTS</span><span>PREVIEW</span></div><h2>{businessName}</h2><p className="preview-sub">{industry} · Business intelligence summary</p><div className="preview-rule"/><h3>Customer sentiment</h3><div className="preview-stats"><div><strong>{positivePct}%</strong><span>Positive</span></div><div><strong>{counts.neutral}</strong><span>Neutral responses</span></div><div><strong>{negativePct}%</strong><span>Negative</span></div></div><h3>Top customer themes</h3>{themes.slice(0,3).map((theme) => <div className="preview-theme" key={theme.name}><b>{theme.name}</b><span>{theme.mentions} mentions</span></div>)}<h3>Market snapshot</h3><p className="preview-text">The sample comparison includes {competitors.length} illustrative competitors. Validate competitor names, pricing, and positioning with current sources before relying on them.</p><div className="preview-footer">Generated from {sourceName} · Sample market data is illustrative</div></div>
          </>}
          <footer className="footer">Foundable Business Intelligence <span>Independent prototype · Not affiliated with or endorsed by Foundable</span></footer>
        </div>
      </section>

      {showProfile && <div className="modal-backdrop" onMouseDown={(e) => {if(e.target === e.currentTarget) setShowProfile(false);}}><form className="profile-modal" onSubmit={(e) => {e.preventDefault();setShowProfile(false);setNotice("Business profile updated for this browser session.");}}><div className="modal-head"><div><div className="eyebrow">WORKSPACE SETTINGS</div><h2>Business profile</h2><p>Set the context for your intelligence workspace.</p></div><button type="button" className="close" onClick={() => setShowProfile(false)}>×</button></div><label>Business name<input value={businessName} onChange={(e) => setBusinessName(e.target.value)} required/></label><label>Industry<input value={industry} onChange={(e) => setIndustry(e.target.value)} required/></label><div className="modal-actions"><button type="button" className="outline-button" onClick={() => setShowProfile(false)}>Cancel</button><button className="primary-button">Save profile</button></div></form></div>}
    </main>
  );
}

function Metric({label,value,change,icon,tone}:{label:string;value:string|number;change:string;icon:string;tone:string}) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><i className={tone}>{icon}</i></div><strong>{value}</strong><small>{change}</small></div>;
}
function Legend({color,label,value}:{color:string;label:string;value:number}) {
  return <div className="legend-row"><i className={color}/><span>{label}</span><b>{value}</b></div>;
}
