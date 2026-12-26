import type { Agent } from "./types";

export const starterAgents: Agent[] = [
  {
    id: "research-pro",
    name: "Research Pro",
    provider: "Example agent",
    description: "Finds sources, extracts facts, and produces structured research briefs.",
    protocol: "MCP",
    skills: ["research", "web search", "competitor analysis", "summarization"],
    status: "ready",
    executions: 128,
    successRate: 96,
    avgLatency: "18s",
    accent: "violet",
    builtIn: true
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    provider: "Example agent",
    description: "Analyzes CSVs, compares metrics, and explains trends.",
    protocol: "OpenAI-compatible API",
    skills: ["data analysis", "csv", "analytics", "pricing", "spreadsheets"],
    status: "ready",
    executions: 84,
    successRate: 94,
    avgLatency: "12s",
    accent: "blue",
    builtIn: true
  },
  {
    id: "code-builder",
    name: "Code Builder",
    provider: "Example agent",
    description: "Plans and implements software changes, then reports files changed.",
    protocol: "Custom API",
    skills: ["coding", "software", "debugging", "website", "automation"],
    status: "ready",
    executions: 73,
    successRate: 91,
    avgLatency: "42s",
    accent: "green",
    builtIn: true
  },
  {
    id: "growth-studio",
    name: "Growth Studio",
    provider: "Example agent",
    description: "Creates campaign concepts, audience segments, and marketing drafts.",
    protocol: "MCP",
    skills: ["marketing", "social media", "campaigns", "copywriting", "branding"],
    status: "ready",
    executions: 61,
    successRate: 89,
    avgLatency: "21s",
    accent: "orange",
    builtIn: true
  }
];