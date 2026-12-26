import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

function clean(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();
}

function safePublicUrl(raw: string): URL {
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Enter a valid public website URL.");
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const blocked = host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") ||
    host === "::1" || host.startsWith("fe80:") || host === "0.0.0.0" ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  if (!host.includes(".") && !host.includes(":") || blocked) {
    throw new Error("Please enter a public website address.");
  }
  return url;
}

async function fetchPublic(urlInput: string, accept = "text/html") {
  let current = safePublicUrl(urlInput);
  for (let redirects = 0; redirects <= 5; redirects++) {
    const response = await fetch(current.toString(), {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; FoundableResearchBot/1.0)",
        accept
      },
      signal: AbortSignal.timeout(12000),
      redirect: "manual",
      cache: "no-store"
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("The website redirected in an unsupported way. Try its full https:// address.");
      current = safePublicUrl(new URL(location, current).toString());
      continue;
    }
    if (!response.ok) throw new Error(`The website returned an error (HTTP ${response.status}). Check the address or try its homepage URL.`);
    return { response, finalUrl: current };
  }
  throw new Error("This website redirected too many times. Try its final homepage URL.");
}

async function fetchWebsite(url: string) {
  let fetched;\n  try { fetched = await fetchPublic(url); } catch (error) {\n    const reason = error instanceof Error ? error.message : "The request failed.";\n    throw new Error("Foundable could not read your submitted website. " + reason + " Some sites block automated requests; try the public homepage URL.");\n  }\n  const { response, finalUrl } = fetched;
  const type = response.headers.get("content-type") || "";
  if (!type.toLowerCase().includes("text/html")) {
    throw new Error("That address did not return a readable HTML webpage. Enter the public homepage, not a PDF or file link.");
  }
  return { html: (await response.text()).slice(0, 600000), finalUrl };
}

type Result = { name: string; url: string; snippet: string; source: string; rank: number };

async function search(query: string): Promise<Result[]> {
  const endpoint = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query);
  const { response } = await fetchPublic(endpoint, "text/html,application/xhtml+xml,*/*");
  const html = (await response.text()).slice(0, 1200000);
  const matches = [...html.matchAll(/<a[^>]*class=["'][^"']*result__a[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const out: Result[] = [];
  for (const match of matches) {
    try {
      const href = match[1].replace(/&amp;/g, "&");
      const parsed = new URL(href, "https://duckduckgo.com");
      const redirected = parsed.searchParams.get("uddg");
      const target = safePublicUrl(redirected || parsed.href);
      if (target.hostname.endsWith("duckduckgo.com")) continue;
      const name = clean(match[2]);
      if (!name) continue;
      const start = match.index || 0;
      const snippetMatch = html.slice(start, start + 2200).match(/class=["'][^"']*result__snippet[^"']*["'][^>]*>([\s\S]*?)<\/[^>]+>/i);
      out.push({ name, url: target.origin, snippet: clean(snippetMatch?.[1] || ""), source: "DuckDuckGo public web results", rank: out.length + 1 });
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
    const { html, finalUrl } = await fetchWebsite(url.toString());
    const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || finalUrl.hostname);
    const description = clean(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)?.[1] || "");
    const headings = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].slice(0, 12).map(m => clean(m[1])).filter(Boolean);
    const bodyText = clean(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).slice(0, 5000);
    const brand = title.split(/[|–—:-]/)[0].trim().slice(0, 70) || finalUrl.hostname.replace(/^www\./, "");
    const context = [description, ...headings, bodyText.slice(0, 700)].join(" ").slice(0, 1100);
    const terms = context.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [];
    const stop = new Set(["this","that","with","from","your","about","have","will","into","their","they","them","what","when","where","which","more","than","also","best","home","page","website","welcome","services","service","business","company","products","product","solutions","solution"]);
    const keywords = [...new Set(terms.filter(w => !stop.has(w) && !w.includes("http")))].slice(0, 10);
    if (!keywords.length && brand === finalUrl.hostname) {
      throw new Error("We reached the website, but couldn't identify what the business offers. Try a homepage with visible text describing its products or services.");
    }
    const query1 = `"${brand}" competitors alternatives`;
    const query2 = `${keywords.slice(0, 5).join(" ")} companies alternatives`;
    let first: Result[] = [];\n    let second: Result[] = [];\n    try {\n      [first, second] = await Promise.all([search(query1), search(query2)]);\n    } catch (error) {\n      const reason = error instanceof Error ? error.message : "Search request failed.";\n      throw new Error("Foundable successfully read your website, but its competitor-search provider is unavailable right now. " + reason + " Please retry shortly.");\n    }
    const ownHost = finalUrl.hostname.replace(/^www\./, "");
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
      business: brand, website: finalUrl.origin, title, description, keywords,
      competitors,
      researchedAt: new Date().toISOString(),
      note: "Rankings are an initial discovery list based on public search results and the website's visible text—not a verified market-share ranking. Review each source before relying on it."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
