import { createContext, ReactNode, useContext, useEffect, useMemo, useReducer } from 'react';
import { persist, restore } from './storage';
import {
  Workflow,
  WorkflowSummary,
  VectorStore,
  KnowledgeFile,
  McpConnector,
  WorkflowNode,
  AgentNode,
  FileSearchNode,
  GuardrailsNode,
  McpNode as WorkflowMcpNode,
  UserApprovalNode,
  TransformNode,
  SetStateNode,
} from '../types/workflow';
import { useEffectOnce } from '../hooks/useEffectOnce';

interface WorkflowState {
  theme: 'dark' | 'light';
  workflows: Workflow[];
  activeWorkflowId?: string;
  vectorStores: VectorStore[];
  recentFiles: KnowledgeFile[];
  customConnectors: McpConnector[];
}

type Action =
  | { type: 'INITIALIZE'; payload: WorkflowState }
  | { type: 'SET_THEME'; payload: 'dark' | 'light' }
  | { type: 'UPSERT_WORKFLOW'; payload: Workflow }
  | { type: 'DELETE_WORKFLOW'; payload: string }
  | { type: 'SET_ACTIVE'; payload: string | undefined }
  | { type: 'UPSERT_VECTOR_STORE'; payload: VectorStore }
  | { type: 'DELETE_VECTOR_STORE'; payload: string }
  | { type: 'REGISTER_FILE'; payload: KnowledgeFile }
  | { type: 'UPSERT_CONNECTOR'; payload: McpConnector };

const STORAGE_KEY = 'agent-builder-state';

const fallbackState: WorkflowState = {
  theme: 'dark',
  workflows: [],
  activeWorkflowId: undefined,
  vectorStores: [],
  recentFiles: [],
  customConnectors: [],
};

interface WorkflowContextValue extends WorkflowState {
  setTheme(mode: 'dark' | 'light'): void;
  upsertWorkflow(workflow: Workflow): void;
  deleteWorkflow(id: string): void;
  setActiveWorkflow(id?: string): void;
  listSummaries(): WorkflowSummary[];
  getWorkflow(id: string): Workflow | undefined;
  upsertVectorStore(store: VectorStore): void;
  deleteVectorStore(id: string): void;
  registerFile(file: KnowledgeFile): void;
  upsertConnector(connector: McpConnector): void;
}

const WorkflowContext = createContext<WorkflowContextValue | undefined>(undefined);

const normalizeNode = (node: WorkflowNode): WorkflowNode => {
  switch (node.kind) {
    case 'agent': {
      const agentNode = node as AgentNode;
      const config = agentNode.config;
      return {
        ...agentNode,
        config: {
          ...config,
          provider: config.provider ?? 'openai',
          temperature: config.temperature ?? 0.6,
          maxOutputTokens: config.maxOutputTokens ?? 2000,
          apiKey: config.apiKey ?? '',
          baseUrl: config.baseUrl ?? '',
        },
      };
    }
    case 'fileSearch': {
      const fileSearchNode = node as FileSearchNode;
      const config = fileSearchNode.config;
      return {
        ...fileSearchNode,
        config: {
          vectorStoreId: config.vectorStoreId,
          maxResults: config.maxResults ?? 10,
          query: config.query ?? '',
        },
      };
    }
    case 'guardrails': {
      const guardrailsNode = node as GuardrailsNode;
      const config = guardrailsNode.config;
      return {
        ...guardrailsNode,
        config: {
          name: config.name ?? 'Guardrails',
          input: config.input ?? 'input_as_text',
          checks: {
            pii: config.checks?.pii ?? false,
            moderation: config.checks?.moderation ?? false,
            jailbreak: config.checks?.jailbreak ?? false,
            hallucination: config.checks?.hallucination ?? false,
          },
          continueOnError: config.continueOnError ?? false,
        },
      };
    }
    case 'mcp': {
      const mcpNode = node as WorkflowMcpNode;
      const connectors = mcpNode.connectors ?? [];
      return { ...mcpNode, connectors };
    }
    case 'userApproval': {
      const userApprovalNode = node as UserApprovalNode;
      const config = userApprovalNode.config ?? {
        role: 'Reviewer',
        instructions: 'Review the draft output and approve or request changes.',
        requireComment: true,
        timeoutMinutes: 60,
        fallbackNodeId: undefined,
      };
      return { ...userApprovalNode, config };
    }
    case 'transform': {
      const transformNode = node as TransformNode;
      const config = transformNode.config ?? {
        language: 'cel',
        expression: '{ output: input }',
        outputPath: 'transformed',
      };
      return { ...transformNode, config };
    }
    case 'setState': {
      const setStateNode = node as SetStateNode;
      const config = setStateNode.config ?? {
        key: 'result.summary',
        value: '{{ last_response }}',
        scope: 'thread',
      };
      return { ...setStateNode, config };
    }
    default:
      return node;
  }
};

const normalizeWorkflow = (workflow: Workflow): Workflow => ({
  ...workflow,
  nodes: workflow.nodes.map(normalizeNode),
});

const reducer = (state: WorkflowState, action: Action): WorkflowState => {
  switch (action.type) {
    case 'INITIALIZE': {
      return action.payload;
    }
    case 'SET_THEME': {
      return { ...state, theme: action.payload };
    }
    case 'UPSERT_WORKFLOW': {
      const exists = state.workflows.some((wf) => wf.id === action.payload.id);
      const workflows = exists
        ? state.workflows.map((wf) => (wf.id === action.payload.id ? action.payload : wf))
        : [...state.workflows, action.payload];

      return {
        ...state,
        workflows,
        activeWorkflowId: action.payload.id,
      };
    }
    case 'DELETE_WORKFLOW': {
      return {
        ...state,
        workflows: state.workflows.filter((wf) => wf.id !== action.payload),
        activeWorkflowId:
          state.activeWorkflowId === action.payload ? undefined : state.activeWorkflowId,
      };
    }
    case 'SET_ACTIVE': {
      return { ...state, activeWorkflowId: action.payload };
    }
    case 'UPSERT_VECTOR_STORE': {
      const exists = state.vectorStores.some((store) => store.id === action.payload.id);
      const vectorStores = exists
        ? state.vectorStores.map((store) => (store.id === action.payload.id ? action.payload : store))
        : [...state.vectorStores, action.payload];
      return { ...state, vectorStores };
    }
    case 'DELETE_VECTOR_STORE': {
      return {
        ...state,
        vectorStores: state.vectorStores.filter((store) => store.id !== action.payload),
      };
    }
    case 'REGISTER_FILE': {
      const recentFiles = [action.payload, ...state.recentFiles].slice(0, 20);
      return { ...state, recentFiles };
    }
    case 'UPSERT_CONNECTOR': {
      const exists = state.customConnectors.some((connector) => connector.id === action.payload.id);
      const customConnectors = exists
        ? state.customConnectors.map((connector) => (connector.id === action.payload.id ? action.payload : connector))
        : [...state.customConnectors, action.payload];
      return { ...state, customConnectors };
    }
    default:
      return state;
  }
};

export const WorkflowProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, fallbackState);

  useEffectOnce(() => {
    const restored = restore(STORAGE_KEY, fallbackState);
    const normalized = { ...fallbackState, ...restored, workflows: (restored.workflows ?? []).map(normalizeWorkflow) };
    dispatch({ type: 'INITIALIZE', payload: normalized });
  });

  useEffect(() => {
    document.body.classList.toggle('light', state.theme === 'light');
  }, [state.theme]);

  const value = useMemo<WorkflowContextValue>(() => {
    const persistState = (overrides: Partial<WorkflowState>) => {
      persist(STORAGE_KEY, { ...state, ...overrides });
    };

    const setTheme = (mode: 'dark' | 'light') => {
      dispatch({ type: 'SET_THEME', payload: mode });
      persistState({ theme: mode });
    };

    const upsertWorkflow = (workflow: Workflow) => {
      const normalizedWorkflow = normalizeWorkflow(workflow);
      dispatch({ type: 'UPSERT_WORKFLOW', payload: normalizedWorkflow });
      const workflows = state.workflows.some((wf) => wf.id === normalizedWorkflow.id)
        ? state.workflows.map((wf) => (wf.id === normalizedWorkflow.id ? normalizedWorkflow : wf))
        : [...state.workflows, normalizedWorkflow];
      persistState({ workflows, activeWorkflowId: normalizedWorkflow.id });
    };

    const deleteWorkflow = (id: string) => {
      dispatch({ type: 'DELETE_WORKFLOW', payload: id });
      persistState({
        workflows: state.workflows.filter((wf) => wf.id !== id),
        activeWorkflowId: state.activeWorkflowId === id ? undefined : state.activeWorkflowId,
      });
    };

    const setActiveWorkflow = (id?: string) => {
      dispatch({ type: 'SET_ACTIVE', payload: id });
      persistState({ activeWorkflowId: id });
    };

    const listSummaries = () =>
      [...state.workflows]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .map(({ id, title, status, updatedAt }) => ({ id, title, status, updatedAt }));

    const getWorkflow = (id: string) => state.workflows.find((wf) => wf.id === id);

    const upsertVectorStore = (store: VectorStore) => {
      dispatch({ type: 'UPSERT_VECTOR_STORE', payload: store });
      const vectorStores = state.vectorStores.some((entry) => entry.id === store.id)
        ? state.vectorStores.map((entry) => (entry.id === store.id ? store : entry))
        : [...state.vectorStores, store];
      persistState({ vectorStores });
    };

    const deleteVectorStore = (id: string) => {
      dispatch({ type: 'DELETE_VECTOR_STORE', payload: id });
      persistState({ vectorStores: state.vectorStores.filter((entry) => entry.id !== id) });
    };

    const registerFile = (file: KnowledgeFile) => {
      dispatch({ type: 'REGISTER_FILE', payload: file });
      const recentFiles = [file, ...state.recentFiles].slice(0, 20);
      persistState({ recentFiles });
    };

    const upsertConnector = (connector: McpConnector) => {
      dispatch({ type: 'UPSERT_CONNECTOR', payload: connector });
      const customConnectors = state.customConnectors.some((entry) => entry.id === connector.id)
        ? state.customConnectors.map((entry) => (entry.id === connector.id ? connector : entry))
        : [...state.customConnectors, connector];
      persistState({ customConnectors });
    };

    return {
      ...state,
      setTheme,
      upsertWorkflow,
      deleteWorkflow,
      setActiveWorkflow,
      listSummaries,
      getWorkflow,
      upsertVectorStore,
      deleteVectorStore,
      registerFile,
      upsertConnector,
    };
  }, [state]);

  return <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>;
};

export const useWorkflowState = () => {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflowState must be used within WorkflowProvider');
  }
  return context;
}; 
