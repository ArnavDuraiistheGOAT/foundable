"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { starterAgents } from "@/lib/demo-data";
import type { Agent, AgentProtocol, TaskRun } from "@/lib/types";

const STORAGE_KEY = "foundable-agent-hub-agents-v1";

const iconFor = (name: string) => {
  const value = name.toLowerCase();
  if (value.includes("research")) return "⌕";
  if (value.includes("data")) return "▥";
  if (value.includes("code")) return "⌘";
  if (value.includes("growth") || value.includes("marketing")) return "✳";
  return "◈";
};

function scoreAgent(agent: Agent, task: string) {
  const words = task.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
  const haystack = [agent.name, agent.description, ...agent.skills].join(" ").toLowerCase();
  const matches = words.filter((word) => haystack.includes(word)).length;
  return matches + agent.successRate / 100;
}

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>(starterAgents);
  const [task, setTask] = useState("Research five competitors, compare their pricing, and create a concise report.");
  const [runs, setRuns] = useState<TaskRun[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showConnect, setShowConnect] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "agents" | "activity">("overview");
  const [agentName, setAgentName] = useState("");
  const [provider, setProvider] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [protocol, setProtocol] = useState<AgentProtocol>("MCP");
  const [skills, setSkills] = useState("research, analysis");
  const [notice, setNotice] = useState("Demo workspace · Agent runs are simulated");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const custom = JSON.parse(saved) as Agent[];
        setAgents([...starterAgents, ...custom.filter((agent) => !starterAgents.some((base) => base.id === agent.id))]);
      }
    } catch {
      setNotice("Could not load saved agents from this browser.");
    }
  }, []);

  const customAgents = useMemo(() => agents.filter((agent) => !agent.builtIn), [agents]);
  const totalRuns = runs.length + agents.reduce((sum, agent) => sum + agent.executions, 0);
  const avgSuccess = Math.round(agents.reduce((sum, agent) => sum + agent.successRate, 0) / Math.max(agents.length, 1));

  function saveCustomAgents(next: Agent[]) {
    setAgents(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next.filter((agent) => !agent.builtIn)));
  }

  function addAgent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!agentName.trim()) return;
    const agent: Agent = {
      id: `custom-${Date.now()}`,
      name: agentName.trim(),
      provider: provider.trim() || "Your agent",
      description: "Custom agent registered in this browser. Connection has not been verified.",
      protocol,
      endpoint: endpoint.trim() || undefined,
      skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      status: "registered",
      executions: 0,
      successRate: 0,
      avgLatency: "—",
      accent: "violet"
    };
    saveCustomAgents([...agents, agent]);
    setAgentName("");
    setProvider("");
    setEndpoint("");
    setSkills("research, analysis");
    setShowConnect(false);
    setNotice("Agent registered locally. Live connection setup is not enabled in this prototype.");
  }

  function removeAgent(id: string) {
    saveCustomAgents(agents.filter((agent) => agent.id !== id));
  }

  async function runTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task.trim() || isRunning) return;
    setIsRunning(true);
    setNotice("Ted is matching your task to the most relevant agents…");
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const ranked = agents
      .map((agent) => ({ agent, score: scoreAgent(agent, task) }))
      .filter((item) => item.score > 1.5)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    const selected = ranked.length ? ranked.map((item) => item.agent) : [agents[0]];
    const result: TaskRun = {
      id: String(Date.now()),
      task,
      agentNames: selected.map((agent) => agent.name),
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "completed",
      summary: `Demo plan: ${selected.map((agent) => agent.name).join(" + ")} would handle this task. No external agent was contacted.`
    };
    setRuns((current) => [result, ...current]);
    setAgents((current) => current.map((agent) => selected.some((chosen) => chosen.id === agent.id)
      ? { ...agent, executions: agent.executions + 1 }
      : agent));
    setIsRunning(false);
    setNotice("Demo run completed. This preview did not call external agents.");
    setActiveTab("activity");
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">f</div><div><strong>foundable</strong><span>AGENT HUB</span></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <button className={`nav-item ${activeTab === "overview" ? "selected" : ""}`} onClick={() => setActiveTab("overview")}><span>◫</span> Overview</button>
        <button className={`nav-item ${activeTab === "agents" ? "selected" : ""}`} onClick={() => setActiveTab("agents")}><span>◈</span> My agents <em>{agents.length}</em></button>
        <button className={`nav-item ${activeTab === "activity" ? "selected" : ""}`} onClick={() => setActiveTab("activity")}><span>↗</span> Activity</button>
        <div className="sidebar-bottom"><div className="avatar">U</div><div><strong>Your workspace</strong><span>Personal account</span></div><span className="more">···</span></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> {activeTab === "overview" ? "Overview" : activeTab === "agents" ? "My agents" : "Activity"}</div><div className="top-actions"><span className="demo-pill"><i /> DEMO MODE</span><button className="profile-button">U</button></div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow">YOUR AGENT WORKSPACE</div><h1>{activeTab === "overview" ? "Agent overview" : activeTab === "agents" ? "Your agents" : "Execution activity"}</h1><p>Connect the AI agents you already use and let Ted coordinate the work.</p></div><button className="primary-button" onClick={() => setShowConnect(true)}>＋ Connect agent</button></div>

          <div className="notice"><span>ⓘ</span>{notice}</div>

          {activeTab === "overview" && <>
            <div className="stats-grid">
              <div className="stat-card"><span>Connected & registered agents</span><strong>{agents.length}</strong><small><b>+{customAgents.length}</b> added by you</small></div>
              <div className="stat-card"><span>Demo task runs</span><strong>{runs.length}</strong><small>In this browser session</small></div>
              <div className="stat-card"><span>Sample agent executions</span><strong>{totalRuns.toLocaleString()}</strong><small>Includes illustrative sample data</small></div>
              <div className="stat-card"><span>Sample success rate</span><strong>{avgSuccess}%</strong><small>Illustrative agent metrics</small></div>
            </div>

            <div className="section-title"><div><h2>Give Ted a task</h2><p>Choose a goal. The matcher suggests agents based on their listed capabilities.</p></div><span className="beta-tag">TASK ROUTER · PREVIEW</span></div>
            <form className="task-card" onSubmit={runTask}>
              <label htmlFor="task">What do you want to get done?</label>
              <textarea id="task" value={task} onChange={(event) => setTask(event.target.value)} placeholder="e.g. Analyze customer feedback and draft a product improvement plan." />
              <div className="task-footer"><span>⌘ Enter to run · Preview only</span><button className="primary-button" disabled={isRunning || !task.trim()}>{isRunning ? <><span className="spinner" /> Matching…</> : "✦ Find agents"}</button></div>
            </form>

            <div className="section-title compact"><div><h2>Available agents</h2><p>Specialists ready to be considered by the task matcher.</p></div><button className="text-button" onClick={() => setActiveTab("agents")}>View all →</button></div>
            <div className="agent-grid">{agents.slice(0, 4).map((agent) => <AgentCard key={agent.id} agent={agent} onRemove={removeAgent} />)}</div>
          </>}

          {activeTab === "agents" && <>
            <div className="section-title"><div><h2>Agent registry</h2><p>Register agents you own. Custom entries are saved only in this browser.</p></div><span className="beta-tag">BYO AGENT</span></div>
            <div className="agent-grid">{agents.map((agent) => <AgentCard key={agent.id} agent={agent} onRemove={removeAgent} />)}</div>
            <div className="info-panel"><strong>How live connections will work</strong><p>This prototype stores agent metadata only. A production integration needs a secure server-side connector, protocol-specific adapters, encrypted credential storage, permission scopes, and health checks. Do not paste API keys or secrets here.</p></div>
          </>}

          {activeTab === "activity" && <>
            <div className="section-title"><div><h2>Recent task runs</h2><p>Review which specialists the local matcher selected.</p></div><span className="beta-tag">LOCAL PREVIEW</span></div>
            {runs.length === 0 ? <div className="empty-state"><div>↗</div><h3>No runs yet</h3><p>Go to Overview and submit a task to see the agent-matching preview.</p><button className="secondary-button" onClick={() => setActiveTab("overview")}>Go to overview</button></div> :
              <div className="run-list">{runs.map((run) => <div className="run-row" key={run.id}><div className="run-icon">✓</div><div className="run-main"><strong>{run.task}</strong><p>{run.summary}</p><div className="run-agents">{run.agentNames.map((name) => <span key={name}>{name}</span>)}</div></div><div className="run-meta"><b>Preview complete</b><span>{run.createdAt}</span></div></div>)}</div>}
          </>}
          <footer>Foundable Agent Hub <span>Independent prototype · Not affiliated with or endorsed by Foundable</span></footer>
        </div>
      </section>

      {showConnect && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowConnect(false); }}>
        <form className="modal" onSubmit={addAgent}>
          <div className="modal-heading"><div><div className="eyebrow">BRING YOUR OWN AGENT</div><h2>Connect an agent</h2><p>Register its details so the matcher can consider it.</p></div><button type="button" className="close-button" onClick={() => setShowConnect(false)}>×</button></div>
          <label>Agent name<input required value={agentName} onChange={(event) => setAgentName(event.target.value)} placeholder="e.g. My research agent" /></label>
          <label>Provider or platform<input value={provider} onChange={(event) => setProvider(event.target.value)} placeholder="e.g. Personal agent, Rowboat" /></label>
          <label>Connection protocol<select value={protocol} onChange={(event) => setProtocol(event.target.value as AgentProtocol)}><option>MCP</option><option>OpenAI-compatible API</option><option>Custom API</option></select></label>
          <label>Endpoint URL <span className="optional">optional · metadata only</span><input value={endpoint} onChange={(event) => setEndpoint(event.target.value)} placeholder="https://your-agent.example.com" /></label>
          <label>Capabilities <span className="optional">comma separated</span><input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="research, coding, analytics" /></label>
          <div className="security-note">🔒 This demo does not call the endpoint or store credentials. Never enter an API key here.</div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowConnect(false)}>Cancel</button><button className="primary-button">Register agent</button></div>
        </form>
      </div>}
    </main>
  );
}

function AgentCard({ agent, onRemove }: { agent: Agent; onRemove: (id: string) => void }) {
  return <article className="agent-card">
    <div className="agent-card-top"><div className={`agent-icon ${agent.accent}`}>{iconFor(agent.name)}</div><span className={`status ${agent.status}`}><i />{agent.status === "ready" ? "Sample ready" : "Registered"}</span></div>
    <h3>{agent.name}</h3><div className="provider">{agent.provider} · {agent.protocol}</div><p>{agent.description}</p>
    <div className="skill-list">{agent.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
    <div className="agent-metrics"><div><strong>{agent.executions}</strong><span>Executions*</span></div><div><strong>{agent.successRate ? `${agent.successRate}%` : "—"}</strong><span>Success*</span></div><div><strong>{agent.avgLatency}</strong><span>Avg. time*</span></div></div>
    {!agent.builtIn && <button className="remove-button" onClick={() => onRemove(agent.id)}>Remove registration</button>}
  </article>;
}