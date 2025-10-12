import {
  Workflow,
  WorkflowNode,
  AgentNode,
  NodeKind,
  IfElseNode,
  FileSearchNode,
  GuardrailsNode,
  McpNode,
  WhileNode,
  UserApprovalNode,
  TransformNode,
  SetStateNode,
} from '../types/workflow';
import { createId } from './ids';

export const createDefaultWorkflow = (title: string): Workflow => {
  const startId = createId();
  const agentId = createId();

  const startNode: WorkflowNode = {
    id: startId,
    kind: 'start',
    title: 'Start',
    description: 'Entry point of the workflow',
    position: { x: 100, y: 240 },
    nextIds: [agentId],
  };

  const agentNode: AgentNode = {
    id: agentId,
    kind: 'agent',
    title: 'Agent',
    description: 'Call the model with your instructions and tools',
    position: { x: 320, y: 240 },
    nextIds: [],
    config: {
      name: 'My agent',
      instructions: 'You are a helpful assistant.',
      model: 'gpt-4o mini',
      reasoning: 'low',
      includeHistory: true,
      tools: [],
      outputFormat: 'text',
      provider: 'openai',
      apiKey: '',
      baseUrl: '',
      temperature: 0.6,
      maxOutputTokens: 2000,
    },
  };

  const now = new Date().toISOString();

  return {
    id: createId(),
    title,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    nodes: [startNode, agentNode],
    startNodeId: startId,
  };
};

export const updateNodePosition = (
  workflow: Workflow,
  nodeId: string,
  position: { x: number; y: number }
): Workflow => ({
  ...workflow,
  nodes: workflow.nodes.map((node) => (node.id === nodeId ? { ...node, position } : node)),
  updatedAt: new Date().toISOString(),
});

export const updateNode = (workflow: Workflow, updatedNode: WorkflowNode): Workflow => ({
  ...workflow,
  nodes: workflow.nodes.map((node) => (node.id === updatedNode.id ? updatedNode : node)),
  updatedAt: new Date().toISOString(),
});

export const addNodeToWorkflow = (workflow: Workflow, node: WorkflowNode): Workflow => ({
  ...workflow,
  nodes: [...workflow.nodes, node],
  updatedAt: new Date().toISOString(),
});

export const removeNodeFromWorkflow = (workflow: Workflow, nodeId: string): Workflow => ({
  ...workflow,
  nodes: workflow.nodes
    .filter((node) => node.id !== nodeId)
    .map((node) => {
      const nextIds = node.nextIds.filter((id) => id !== nodeId);

      if (node.kind === 'ifElse') {
        const ifElseNode = node as IfElseNode;
        return {
          ...ifElseNode,
          nextIds,
          cases: ifElseNode.cases.map((branch) =>
            branch.nextId === nodeId ? { ...branch, nextId: undefined } : branch
          ),
          elseId: ifElseNode.elseId === nodeId ? undefined : ifElseNode.elseId,
        };
      }

      if (node.kind === 'userApproval') {
        const userApprovalNode = node as UserApprovalNode;
        return {
          ...userApprovalNode,
          nextIds,
          config: {
            ...userApprovalNode.config,
            fallbackNodeId: userApprovalNode.config.fallbackNodeId === nodeId ? undefined : userApprovalNode.config.fallbackNodeId,
          },
        };
      }

      return { ...node, nextIds };
    }),
  updatedAt: new Date().toISOString(),
});

export const createNode = (kind: NodeKind, position: { x: number; y: number }): WorkflowNode => {
  const id = createId();

  switch (kind) {
    case 'agent': {
      return {
        id,
        kind: 'agent',
        title: 'Agent',
        description: 'Call a model with instructions and tools.',
        position,
        nextIds: [],
        config: {
          name: 'New agent',
          instructions: 'You are a helpful assistant.',
          model: 'gpt-4o mini',
          reasoning: 'low',
          includeHistory: true,
          tools: [],
          outputFormat: 'text',
          provider: 'openai',
          apiKey: '',
          baseUrl: '',
          temperature: 0.6,
          maxOutputTokens: 2000,
        },
      } as AgentNode;
    }
    case 'ifElse': {
      return {
        id,
        kind: 'ifElse',
        title: 'If / Else',
        description: 'Branch execution with Common Expression Language conditions.',
        position,
        nextIds: [],
        cases: [{ id: createId(), label: 'Case 1', condition: 'input.flag == true' }],
      } as IfElseNode;
    }
    case 'fileSearch': {
      return {
        id,
        kind: 'fileSearch',
        title: 'File search',
        description: 'Query a vector store for relevant information.',
        position,
        nextIds: [],
        config: { vectorStoreId: undefined, maxResults: 10, query: '' },
      } as FileSearchNode;
    }
    case 'guardrails': {
      return {
        id,
        kind: 'guardrails',
        title: 'Guardrails',
        description: 'Run moderation, PII, jailbreak, or hallucination checks.',
        position,
        nextIds: [],
        config: {
          name: 'Guardrails',
          input: 'input_as_text',
          checks: { pii: false, moderation: false, jailbreak: false, hallucination: false },
          continueOnError: false,
        },
      } as GuardrailsNode;
    }
    case 'mcp': {
      return {
        id,
        kind: 'mcp',
        title: 'MCP',
        description: 'Invoke a Model Context Protocol server.',
        position,
        nextIds: [],
        connectors: [],
      } as McpNode;
    }
    case 'while': {
      return {
        id,
        kind: 'while',
        title: 'While',
        description: 'Loop while a condition is true.',
        position,
        nextIds: [],
        expression: 'input.flag == true',
      } as WhileNode;
    }
    case 'userApproval': {
      return {
        id,
        kind: 'userApproval',
        title: 'User approval',
        description: 'Pause execution until a reviewer approves.',
        position,
        nextIds: [],
        config: {
          role: 'Reviewer',
          instructions: 'Review the draft output and approve or request changes.',
          requireComment: true,
          timeoutMinutes: 60,
          fallbackNodeId: undefined,
        },
      } as UserApprovalNode;
    }
    case 'transform': {
      return {
        id,
        kind: 'transform',
        title: 'Transform',
        description: 'Map or clean intermediate data.',
        position,
        nextIds: [],
        config: {
          language: 'cel',
          expression: "{ output: input }",
          outputPath: 'transformed',
        },
      } as TransformNode;
    }
    case 'setState': {
      return {
        id,
        kind: 'setState',
        title: 'Set state',
        description: 'Write data to workflow memory.',
        position,
        nextIds: [],
        config: {
          key: 'result.summary',
          value: '{{ last_response }}',
          scope: 'thread',
        },
      } as SetStateNode;
    }
    case 'end':
      return {
        id,
        kind: 'end',
        title: 'End',
        description: 'Complete the workflow.',
        position,
        nextIds: [],
      };
    case 'note':
      return {
        id,
        kind: 'note',
        title: 'Note',
        description: 'Add context or instructions for collaborators.',
        position,
        nextIds: [],
      };
    case 'start':
      return {
        id,
        kind: 'start',
        title: 'Start',
        description: 'Workflow entry point.',
        position,
        nextIds: [],
      };
    default:
      return {
        id,
        kind,
        title: kind,
        description: '',
        position,
        nextIds: [],
      };
  }
};
