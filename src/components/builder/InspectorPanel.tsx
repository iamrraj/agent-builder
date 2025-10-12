import { ChangeEvent, useMemo } from 'react';
import Button from '../Button';
import Icon from '../Icon';
import { useWorkflowState } from '../../state/WorkflowProvider';
import { useModal } from '../../state/ModalProvider';
import {
  Workflow,
  WorkflowNode,
  AgentNode,
  IfElseNode,
  FileSearchNode,
  GuardrailsNode,
  McpNode,
  WhileNode,
  UserApprovalNode,
  TransformNode,
  SetStateNode,
} from '../../types/workflow';
import { createId } from '../../utils/ids';

interface InspectorPanelProps {
  workflow: Workflow;
  node?: WorkflowNode;
  onUpdate(node: WorkflowNode): void;
  onDelete(id: string): void;
  isOpen: boolean;
  onClose(): void;
}

type GuardrailToggle = keyof GuardrailsNode['config']['checks'];

const guardrailLabels: Record<GuardrailToggle, string> = {
  pii: 'Personally identifiable information',
  moderation: 'Moderation',
  jailbreak: 'Jailbreak',
  hallucination: 'Hallucination',
};

const InspectorPanel = ({ workflow, node, onUpdate, onDelete, isOpen, onClose }: InspectorPanelProps) => {
  const { vectorStores, customConnectors } = useWorkflowState();
  const { openModal } = useModal();

  const otherNodes = useMemo(
    () => workflow.nodes.filter((candidate) => candidate.id !== node?.id),
    [workflow.nodes, node?.id]
  );

  if (!isOpen || !node) {
    return null;
  }

  const handleGeneralField = (field: 'title' | 'description') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onUpdate({ ...node, [field]: event.target.value });
    };

  const handleConnectionAdd = (event: ChangeEvent<HTMLSelectElement>) => {
    const targetId = event.target.value;
    if (!targetId) {
      return;
    }

    const uniqueNext = Array.from(new Set([...node.nextIds, targetId]));
    onUpdate({ ...node, nextIds: uniqueNext });
  };

  const handleConnectionRemove = (targetId: string) => {
    onUpdate({ ...node, nextIds: node.nextIds.filter((id) => id !== targetId) });
  };

  const renderConnections = () => (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-200">Next nodes</h3>
      <div className="space-y-2">
        {node.nextIds.length === 0 ? (
          <p className="text-xs text-slate-500">No connections yet.</p>
        ) : (
          node.nextIds.map((targetId) => {
            const target = workflow.nodes.find((entry) => entry.id === targetId);
            return (
              <div key={targetId} className="flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2 text-xs">
                <span>{target?.title ?? 'Unknown node'}</span>
                <button
                  className="text-slate-500 transition hover:text-slate-200"
                  onClick={() => handleConnectionRemove(targetId)}
                >
                  <Icon name="close" className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
      <select
        className="w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-xs focus:border-sky-500 focus:outline-none"
        value=""
        onChange={handleConnectionAdd}
      >
        <option value="">Add connection…</option>
        {otherNodes.map((candidate) => (
          <option key={candidate.id} value={candidate.id}>
            {candidate.title}
          </option>
        ))}
      </select>
    </section>
  );

  const renderAgentPanel = (agentNode: AgentNode) => (
    <section className="space-y-4">
      <label className="block text-sm font-medium text-slate-200">
        Display name
        <input
          className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          value={agentNode.config.name}
          onChange={(event) =>
            onUpdate({
              ...agentNode,
              config: { ...agentNode.config, name: event.target.value },
            })
          }
        />
      </label>
      <label className="block text-sm font-medium text-slate-200">
        Instructions
        <textarea
          className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          rows={4}
          value={agentNode.config.instructions}
          onChange={(event) =>
            onUpdate({
              ...agentNode,
              config: { ...agentNode.config, instructions: event.target.value },
            })
          }
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-200">
          Provider
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.provider ?? 'openai'}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, provider: event.target.value as AgentNode['config']['provider'] },
              })
            }
          >
            <option value="openai">OpenAI</option>
            <option value="azure">Azure OpenAI</option>
            <option value="custom">Custom endpoint</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-200">
          Model
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.model}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, model: event.target.value },
              })
            }
          >
            <option value="gpt-4o mini">gpt-4o mini</option>
            <option value="gpt-4.1">gpt-4.1</option>
            <option value="gpt-4o">gpt-4o</option>
            <option value="gpt-5-preview">gpt-5-preview</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-200">
          Reasoning effort
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.reasoning}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: {
                  ...agentNode.config,
                  reasoning: event.target.value as AgentNode['config']['reasoning'],
                },
              })
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-200">
          Output format
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.outputFormat}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: {
                  ...agentNode.config,
                  outputFormat: event.target.value as AgentNode['config']['outputFormat'],
                },
              })
            }
          >
            <option value="text">Text</option>
            <option value="json">JSON</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-200">
          Temperature
          <input
            type="number"
            min={0}
            max={1}
            step={0.1}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.temperature ?? 0.6}
            onChange={(event) => {
              const value = Number(event.target.value);
              const temperature = Number.isNaN(value) ? agentNode.config.temperature ?? 0.6 : Math.max(0, Math.min(1, value));
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, temperature },
              });
            }}
          />
        </label>
        <label className="text-sm font-medium text-slate-200">
          Max output tokens
          <input
            type="number"
            min={1}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.maxOutputTokens ?? ''}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: {
                  ...agentNode.config,
                  maxOutputTokens: event.target.value ? Number(event.target.value) : undefined,
                },
              })
            }
          />
        </label>
        <label className="text-sm font-medium text-slate-200 sm:col-span-2">
          API key (stored locally)
          <input
            type="password"
            autoComplete="off"
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={agentNode.config.apiKey ?? ''}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, apiKey: event.target.value },
              })
            }
          />
        </label>
        <label className="text-sm font-medium text-slate-200 sm:col-span-2">
          Base URL (optional)
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="https://api.openai.com/v1"
            value={agentNode.config.baseUrl ?? ''}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, baseUrl: event.target.value },
              })
            }
          />
        </label>
        <label className="text-sm font-medium text-slate-200 sm:col-span-2">
          Include chat history
          <input
            type="checkbox"
            className="mt-3 h-4 w-4 rounded border-surface-border text-sky-500 focus:ring-sky-500"
            checked={agentNode.config.includeHistory}
            onChange={(event) =>
              onUpdate({
                ...agentNode,
                config: { ...agentNode.config, includeHistory: event.target.checked },
              })
            }
          />
        </label>
      </div>
      <p className="text-xs text-slate-500">API keys are stored locally for preview only. Configure secure storage when wiring up your backend.</p>
    </section>
  );

  const renderIfElsePanel = (ifNode: IfElseNode) => {
    const syncNextIds = (nodeToUpdate: IfElseNode) => {
      const next = [
        ...nodeToUpdate.cases.map((branch) => branch.nextId).filter(Boolean),
        nodeToUpdate.elseId,
      ].filter((value): value is string => Boolean(value));
      return { ...nodeToUpdate, nextIds: Array.from(new Set(next)) };
    };

    return (
      <section className="space-y-5">
        <p className="text-sm text-slate-400">
          Use Common Expression Language to evaluate each branch.
        </p>
        <div className="space-y-4">
          {ifNode.cases.map((branch, index) => (
            <div key={branch.id} className="rounded-xl border border-surface-border bg-surface-muted p-4 space-y-3">
              <header className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-200">Case {index + 1}</div>
                <button
                  className="text-slate-500 transition hover:text-slate-200"
                  onClick={() => {
                    const nextCases = ifNode.cases.filter((candidate) => candidate.id !== branch.id);
                    onUpdate(syncNextIds({ ...ifNode, cases: nextCases }));
                  }}
                  aria-label="Remove case"
                >
                  <Icon name="close" className="h-4 w-4" />
                </button>
              </header>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Case name (optional)
                <input
                  className="mt-2 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={branch.label}
                  onChange={(event) => {
                    const nextCases = ifNode.cases.map((candidate) =>
                      candidate.id === branch.id ? { ...candidate, label: event.target.value } : candidate
                    );
                    onUpdate(syncNextIds({ ...ifNode, cases: nextCases }));
                  }}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Condition
                <input
                  className="mt-2 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  placeholder="Enter condition, e.g. input.flag == true"
                  value={branch.condition}
                  onChange={(event) => {
                    const nextCases = ifNode.cases.map((candidate) =>
                      candidate.id === branch.id
                        ? { ...candidate, condition: event.target.value }
                        : candidate
                    );
                    onUpdate(syncNextIds({ ...ifNode, cases: nextCases }));
                  }}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Go to
                <select
                  className="mt-2 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={branch.nextId ?? ''}
                  onChange={(event) => {
                    const nextCases = ifNode.cases.map((candidate) =>
                      candidate.id === branch.id ? { ...candidate, nextId: event.target.value } : candidate
                    );
                    onUpdate(syncNextIds({ ...ifNode, cases: nextCases }));
                  }}
                >
                  <option value="">Select…</option>
                  {otherNodes.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          className="w-full justify-center"
          onClick={() =>
            onUpdate(
              syncNextIds({
                ...ifNode,
                cases: [
                  ...ifNode.cases,
                  { id: createId(), label: '', condition: 'true', nextId: undefined },
                ],
              })
            )
          }
        >
          Add condition
        </Button>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Else branch
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={ifNode.elseId ?? ''}
            onChange={(event) =>
              onUpdate(
                syncNextIds({
                  ...ifNode,
                  elseId: event.target.value || undefined,
                })
              )
            }
          >
            <option value="">None</option>
            {otherNodes.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.title}
              </option>
            ))}
          </select>
        </label>
      </section>
    );
  };

  const renderFileSearchPanel = (fileNode: FileSearchNode) => {
    const handleConfigChange = (config: Partial<FileSearchNode['config']>) => {
      onUpdate({ ...fileNode, config: { ...fileNode.config, ...config } });
    };

    const selectedStore = vectorStores.find((store) => store.id === fileNode.config.vectorStoreId);

    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Vector store</h3>
          <Button
            type="button"
            variant="secondary"
            className="gap-2"
            onClick={() =>
              openModal('vectorStores', {
                selectedId: fileNode.config.vectorStoreId,
                onSelect: (storeId: string) => handleConfigChange({ vectorStoreId: storeId }),
              })
            }
          >
            Manage
          </Button>
        </div>
        <select
          className="w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          value={fileNode.config.vectorStoreId ?? ''}
          onChange={(event) => handleConfigChange({ vectorStoreId: event.target.value || undefined })}
        >
          <option value="">Enter vector store id</option>
          {vectorStores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
        {selectedStore && (
          <p className="text-xs text-slate-500">
            Files attached: {selectedStore.files.length} · Created {new Date(selectedStore.createdAt).toLocaleString()}
          </p>
        )}
        <label className="block text-sm font-medium text-slate-200">
          Max results
          <input
            type="number"
            min={1}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={fileNode.config.maxResults}
            onChange={(event) => handleConfigChange({ maxResults: Number(event.target.value) })}
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Query
          <textarea
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="Enter file search input. Use {{ curly braces }} to insert variables."
            rows={4}
            value={fileNode.config.query}
            onChange={(event) => handleConfigChange({ query: event.target.value })}
          />
        </label>
      </section>
    );
  };

  const renderUserApprovalPanel = (approvalNode: UserApprovalNode) => {
    const updateConfig = (config: Partial<UserApprovalNode['config']>) => {
      const nextConfig = { ...approvalNode.config, ...config };
      const nextIds = approvalNode.nextIds;
      const fallbackId = nextConfig.fallbackNodeId;
      const filtered = fallbackId
        ? Array.from(new Set([...nextIds.filter((id) => id !== fallbackId), fallbackId]))
        : nextIds.filter((id) => id !== approvalNode.config.fallbackNodeId);
      onUpdate({ ...approvalNode, config: nextConfig, nextIds: filtered });
    };

    return (
      <section className="space-y-4">
        <label className="block text-sm font-medium text-slate-200">
          Approver role
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={approvalNode.config.role}
            onChange={(event) => updateConfig({ role: event.target.value })}
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Request
          <textarea
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            rows={3}
            value={approvalNode.config.instructions}
            onChange={(event) => updateConfig({ instructions: event.target.value })}
          />
        </label>
        <label className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-slate-200">
          Require comment on decision
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-surface-border text-sky-500 focus:ring-sky-500"
            checked={approvalNode.config.requireComment}
            onChange={(event) => updateConfig({ requireComment: event.target.checked })}
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Timeout (minutes)
          <input
            type="number"
            min={5}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={approvalNode.config.timeoutMinutes}
            onChange={(event) => updateConfig({ timeoutMinutes: Number(event.target.value) })}
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Fallback on timeout
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={approvalNode.config.fallbackNodeId ?? ''}
            onChange={(event) => updateConfig({ fallbackNodeId: event.target.value || undefined })}
          >
            <option value="">None</option>
            {otherNodes.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.title}
              </option>
            ))}
          </select>
        </label>
      </section>
    );
  };

  const renderGuardrailsPanel = (guardNode: GuardrailsNode) => {
    const handleConfigChange = (config: Partial<GuardrailsNode['config']>) => {
      onUpdate({ ...guardNode, config: { ...guardNode.config, ...config } });
    };

    const toggleCheck = (key: GuardrailToggle) => {
      handleConfigChange({
        checks: { ...guardNode.config.checks, [key]: !guardNode.config.checks[key] },
      });
    };

    return (
      <section className="space-y-4">
        <label className="block text-sm font-medium text-slate-200">
          Name
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={guardNode.config.name}
            onChange={(event) => handleConfigChange({ name: event.target.value })}
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Input value
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={guardNode.config.input}
            onChange={(event) => handleConfigChange({ input: event.target.value })}
          />
        </label>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">Checks</h3>
          <div className="space-y-2">
            {(Object.keys(guardrailLabels) as GuardrailToggle[]).map((key) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-slate-200"
              >
                <span>{guardrailLabels[key]}</span>
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-surface-border text-sky-500 focus:ring-sky-500"
                  checked={guardNode.config.checks[key]}
                  onChange={() => toggleCheck(key)}
                />
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-slate-200">
          Continue on error
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-surface-border text-sky-500 focus:ring-sky-500"
            checked={guardNode.config.continueOnError}
            onChange={(event) => handleConfigChange({ continueOnError: event.target.checked })}
          />
        </label>
      </section>
    );
  };

  const renderTransformPanel = (transformNode: TransformNode) => {
    const updateConfig = (config: Partial<TransformNode['config']>) => {
      onUpdate({ ...transformNode, config: { ...transformNode.config, ...config } });
    };

    return (
      <section className="space-y-4">
        <label className="text-sm font-medium text-slate-200">
          Language
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={transformNode.config.language}
            onChange={(event) => updateConfig({ language: event.target.value as TransformNode['config']['language'] })}
          >
            <option value="cel">Common Expression Language (CEL)</option>
            <option value="javascript">JavaScript</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-200">
          Expression
          <textarea
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none font-mono"
            rows={4}
            value={transformNode.config.expression}
            onChange={(event) => updateConfig({ expression: event.target.value })}
          />
        </label>
        <label className="text-sm font-medium text-slate-200">
          Output path
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="response.enriched"
            value={transformNode.config.outputPath}
            onChange={(event) => updateConfig({ outputPath: event.target.value })}
          />
        </label>
      </section>
    );
  };

  const renderSetStatePanel = (stateNode: SetStateNode) => {
    const updateConfig = (config: Partial<SetStateNode['config']>) => {
      onUpdate({ ...stateNode, config: { ...stateNode.config, ...config } });
    };

    return (
      <section className="space-y-4">
        <label className="text-sm font-medium text-slate-200">
          Key
          <input
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="conversation.summary"
            value={stateNode.config.key}
            onChange={(event) => updateConfig({ key: event.target.value })}
          />
        </label>
        <label className="text-sm font-medium text-slate-200">
          Value
          <textarea
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            rows={3}
            placeholder="{{ last_response }}"
            value={stateNode.config.value}
            onChange={(event) => updateConfig({ value: event.target.value })}
          />
        </label>
        <label className="text-sm font-medium text-slate-200">
          Scope
          <select
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={stateNode.config.scope}
            onChange={(event) => updateConfig({ scope: event.target.value as SetStateNode['config']['scope'] })}
          >
            <option value="thread">Thread</option>
            <option value="run">Run</option>
          </select>
        </label>
      </section>
    );
  };

  const renderMcpPanel = (mcpNode: McpNode) => (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">Connected servers</h3>
        <Button
          type="button"
          variant="secondary"
          className="gap-2"
          onClick={() =>
            openModal('mcpConnect', {
              onAdd: (connector: McpNode['connectors'][number]) => {
                if (mcpNode.connectors.some((existing) => existing.id === connector.id)) {
                  return;
                }
                onUpdate({ ...mcpNode, connectors: [...mcpNode.connectors, connector] });
              },
            })
          }
        >
          <Icon name="plus" className="h-4 w-4" />
          Add
        </Button>
      </div>
      {mcpNode.connectors.length === 0 ? (
        <p className="rounded-lg border border-dashed border-surface-border bg-surface-muted/60 p-6 text-sm text-slate-400">
          No MCP servers attached yet. Add one from the catalog or connect a custom server.
        </p>
      ) : (
        <div className="space-y-2">
          {mcpNode.connectors.map((connector) => (
            <div
              key={connector.id}
              className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-slate-200"
            >
              <div>
                <p className="font-semibold">{connector.name}</p>
                <p className="text-xs text-slate-500 capitalize">{connector.provider}</p>
              </div>
              <button
                className="text-slate-500 transition hover:text-slate-200"
                onClick={() =>
                  onUpdate({
                    ...mcpNode,
                    connectors: mcpNode.connectors.filter((existing) => existing.id !== connector.id),
                  })
                }
                aria-label="Remove connector"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      {customConnectors.length > 0 && (
        <p className="text-xs text-slate-500">
          {customConnectors.length} custom connector{customConnectors.length === 1 ? '' : 's'} saved in this workspace.
        </p>
      )}
    </section>
  );

  const renderWhilePanel = (whileNode: WhileNode) => (
    <section className="space-y-4">
      <label className="block text-sm font-medium text-slate-200">
        Expression
        <input
          className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          placeholder="input.flag == true"
          value={whileNode.expression}
          onChange={(event) => onUpdate({ ...whileNode, expression: event.target.value })}
        />
      </label>
      <p className="text-xs text-slate-500">
        Use Common Expression Language to describe the loop condition. The workflow executes again while this expression resolves to true.
      </p>
    </section>
  );

  const shouldShowConnections = node.kind !== 'ifElse' && node.kind !== 'end' && node.kind !== 'note';

  return (
    <aside className="flex w-96 flex-col border-l border-surface-border bg-surface/60">
      <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-200">{node.title}</h2>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{node.kind}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="text-slate-400 hover:text-rose-400" onClick={() => onDelete(node.id)}>
            <Icon name="trash" className="h-4 w-4" />
          </Button>
          <Button variant="ghost" className="text-slate-400 hover:text-slate-200" onClick={onClose}>
            <Icon name="close" className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-6 text-sm text-slate-200">
          <label className="block text-sm font-medium text-slate-200">
            Title
            <input
              className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={node.title}
              onChange={handleGeneralField('title')}
            />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Description
            <textarea
              className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              rows={3}
              value={node.description ?? ''}
              onChange={handleGeneralField('description')}
            />
          </label>

          {node.kind === 'agent' && renderAgentPanel(node as AgentNode)}
          {node.kind === 'ifElse' && renderIfElsePanel(node as IfElseNode)}
          {node.kind === 'fileSearch' && renderFileSearchPanel(node as FileSearchNode)}
          {node.kind === 'guardrails' && renderGuardrailsPanel(node as GuardrailsNode)}
          {node.kind === 'mcp' && renderMcpPanel(node as McpNode)}
          {node.kind === 'while' && renderWhilePanel(node as WhileNode)}
          {node.kind === 'userApproval' && renderUserApprovalPanel(node as UserApprovalNode)}
          {node.kind === 'transform' && renderTransformPanel(node as TransformNode)}
          {node.kind === 'setState' && renderSetStatePanel(node as SetStateNode)}

          {shouldShowConnections && renderConnections()}
        </div>
      </div>
    </aside>
  );
};

export default InspectorPanel;
