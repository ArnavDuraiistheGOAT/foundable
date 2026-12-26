export type AgentProtocol = "MCP" | "OpenAI-compatible API" | "Custom API";
export type AgentStatus = "ready" | "registered";

export type Agent = {
  id: string;
  name: string;
  provider: string;
  description: string;
  protocol: AgentProtocol;
  endpoint?: string;
  skills: string[];
  status: AgentStatus;
  executions: number;
  successRate: number;
  avgLatency: string;
  accent: string;
  builtIn?: boolean;
};

export type TaskRun = {
  id: string;
  task: string;
  agentNames: string[];
  createdAt: string;
  status: "completed" | "running";
  summary: string;
};