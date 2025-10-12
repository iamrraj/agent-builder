export type ThemeMode = 'dark' | 'light';

export type NodeKind =
  | 'start'
  | 'agent'
  | 'ifElse'
  | 'end'
  | 'note'
  | 'fileSearch'
  | 'guardrails'
  | 'mcp'
  | 'while'
  | 'userApproval'
  | 'transform'
  | 'setState';

export interface BaseNode {
  id: string;
  kind: NodeKind;
  title: string;
  description?: string;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  nextIds: string[];
}

export interface AgentConfig {
  name: string;
  instructions: string;
  model: string;
  reasoning: 'low' | 'medium' | 'high';
  includeHistory: boolean;
  tools: string[];
  outputFormat: 'text' | 'json';
  provider: 'openai' | 'azure' | 'custom';
  apiKey?: string;
  baseUrl?: string;
  temperature: number;
  maxOutputTokens?: number;
}

export interface AgentNode extends BaseNode {
  kind: 'agent';
  config: AgentConfig;
}

export interface IfElseCase {
  id: string;
  label: string;
  condition: string;
  nextId?: string;
}

export interface IfElseNode extends BaseNode {
  kind: 'ifElse';
  cases: IfElseCase[];
  elseId?: string;
}

export interface FileSearchConfig {
  vectorStoreId?: string;
  maxResults: number;
  query: string;
}

export interface FileSearchNode extends BaseNode {
  kind: 'fileSearch';
  config: FileSearchConfig;
}

export interface GuardrailConfig {
  name: string;
  input: string;
  checks: {
    pii: boolean;
    moderation: boolean;
    jailbreak: boolean;
    hallucination: boolean;
  };
  continueOnError: boolean;
}

export interface GuardrailsNode extends BaseNode {
  kind: 'guardrails';
  config: GuardrailConfig;
}

export interface McpConnector {
  id: string;
  name: string;
  provider: 'openai' | 'thirdParty' | 'custom';
  icon: string;
  description?: string;
  url?: string;
  authType?: 'oauth' | 'apiKey' | 'none';
  secret?: string;
}

export interface McpNode extends BaseNode {
  kind: 'mcp';
  connectors: McpConnector[];
}

export interface WhileNode extends BaseNode {
  kind: 'while';
  expression: string;
}

export interface UserApprovalConfig {
  role: string;
  instructions: string;
  requireComment: boolean;
  timeoutMinutes: number;
  fallbackNodeId?: string;
}

export interface UserApprovalNode extends BaseNode {
  kind: 'userApproval';
  config: UserApprovalConfig;
}

export interface TransformConfig {
  language: 'cel' | 'javascript';
  expression: string;
  outputPath: string;
}

export interface TransformNode extends BaseNode {
  kind: 'transform';
  config: TransformConfig;
}

export interface SetStateConfig {
  key: string;
  value: string;
  scope: 'thread' | 'run';
}

export interface SetStateNode extends BaseNode {
  kind: 'setState';
  config: SetStateConfig;
}

export type WorkflowNode =
  | BaseNode
  | AgentNode
  | IfElseNode
  | FileSearchNode
  | GuardrailsNode
  | McpNode
  | WhileNode
  | UserApprovalNode
  | TransformNode
  | SetStateNode;

export interface Workflow {
  id: string;
  title: string;
  status: 'draft' | 'published';
  updatedAt: string;
  createdAt: string;
  nodes: WorkflowNode[];
  startNodeId: string;
}

export interface KnowledgeFile {
  id: string;
  filename: string;
  size: number;
  uploadedAt: string;
}

export interface VectorStore {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  files: KnowledgeFile[];
}

export interface WorkflowSummary {
  id: string;
  title: string;
  status: 'draft' | 'published';
  updatedAt: string;
}
