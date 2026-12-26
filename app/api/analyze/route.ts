import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

function clean(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();
}

function safePublicUrl(raw: string): URL {
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Enter a valid public website URL.");
  const host = url.hostname.toLowerCase();
  if (!host.includes(".") || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") ||
      /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
      host === "::1" || host.startsWith("[fe80:")) {
    throw new Error("Please enter a public website address.");
  }
  return url;
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: { "user-agent": "FoundableResearchBot/1.0 (+https://foundable.example)", "accept": "text/html" },
    signal: AbortSignal.timeout(10000),
    redirect: "error"
  });
  if (!response.ok) throw new Error("We couldn't access that website. Check the URL and try again.");
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html")) throw new Error("That link did not return a readable webpage.");
  return (await response.text()).slice(0, 600000);
}

type Result = { name: string; url: string; snippet: string; source: string; rank: number };

async function search(query: string): Promise<Result[]> {
  const endpoint = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query);
  const html = await fetchText(endpoint);
  const matches = [...html.matchAll(/<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
  const out: Result[] = [];
  for (const match of matches) {
    let href = match[1].replace(/&amp;/g, "&");
    try {
      const parsed = new URL(href, "https://duckduckgo.com");
      const redirected = parsed.searchParams.get("uddg");
      const target = new URL(redirected || parsed.href);
      if (!["http:", "https:"].includes(target.protocol)) continue;
      const name = clean(match[2]);
      if (!name || !target.hostname.includes(".")) continue;
      const snippetMatch = html.slice((match.index || 0), (match.index || 0) + 1800).match(/class="result__snippet"[^>]*>([\s\S]*?)<\/[^>]+>/i);
      out.push({ name, url: target.origin, snippet: clean(snippetMatch?.[1] || ""), source: "DuckDuckGo web results", rank: out.length + 1 });
    } catch {}
  }
  return out;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const submitted = String(body.url || "").trim();
    if (!submitted) return NextResponse.json({ error: "Enter your website URL to begin." }, { status: 400 });
    const url = safePublicUrl(/^https?:\/\//i.test(submitted) ? submitted : "https://" + submitted);
    const html = await fetchText(url.toString());
    const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || url.hostname);
    const description = clean(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)?.[1] || "");
    const headings = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].slice(0, 12).map(m => clean(m[1])).filter(Boolean);
    const bodyText = clean(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).slice(0, 5000);
    const brand = title.split(/[|–—:-]/)[0].trim().slice(0, 70) || url.hostname.replace(/^www\./, "");
    const context = [description, ...headings, bodyText.slice(0, 700)].join(" ").slice(0, 1100);
    const terms = context.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [];
    const stop = new Set(["this","that","with","from","your","about","have","will","into","their","they","them","what","when","where","which","more","than","also","best","home","page","website","welcome","services","service","business","company","products","product","solutions","solution"]);
    const keywords = [...new Set(terms.filter(w => !stop.has(w) && !w.includes("http")))].slice(0, 10);
    const query1 = `"${brand}" competitors alternatives`;
    const query2 = `${keywords.slice(0, 4).join(" ")} companies alternatives`;
    const [first, second] = await Promise.all([search(query1), search(query2)]);
    const ownHost = url.hostname.replace(/^www\./, "");
    const excluded = /duckduckgo|google\.|bing\.|facebook|instagram|linkedin|youtube|wikipedia|crunchbase|g2\.com|capterra|trustpilot|reddit|yelp|bbb\.org/i;
    const merged = [...first, ...second].filter(item => {
      try {
        const host = new URL(item.url).hostname.replace(/^www\./, "");
        return host !== ownHost && !host.endsWith("." + ownHost) && !excluded.test(host) && !/privacy|terms|login|sign.?in/i.test(item.name);
      } catch { return false; }
    });
    const seen = new Set<string>();
    const competitors = merged.filter(item => {
      const host = new URL(item.url).hostname.replace(/^www\./, "");
      if (seen.has(host)) return false;
      seen.add(host); return true;
    }).slice(0, 10).map((item, index) => ({ ...item, rank: index + 1 }));
    return NextResponse.json({
      business: brand, website: url.origin, title, description, keywords,
      competitors,
      researchedAt: new Date().toISOString(),
      note: "Rankings are an initial discovery list based on public search results and the website's visible text—not a verified market-share ranking. Review each source before relying on it."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
