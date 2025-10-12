import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import TopBar from '../components/TopBar';
import PalettePanel from '../components/builder/PalettePanel';
import WorkflowCanvas from '../components/builder/WorkflowCanvas';
import InspectorPanel from '../components/builder/InspectorPanel';
import Button from '../components/Button';
import Icon from '../components/Icon';
import Badge from '../components/Badge';
import { useWorkflowState } from '../state/WorkflowProvider';
import { useModal } from '../state/ModalProvider';
import { Workflow, WorkflowNode } from '../types/workflow';
import {
  addNodeToWorkflow,
  createNode,
  removeNodeFromWorkflow,
  updateNode,
  updateNodePosition,
} from '../utils/workflow';
import { NodeKind } from '../types/workflow';

const BuilderPage = () => {
  const navigate = useNavigate();
  const { workflowId } = useParams();
  const [searchParams] = useSearchParams();
  const queryWorkflowId = searchParams.get('workflow') ?? undefined;
  const resolvedWorkflowId = workflowId ?? queryWorkflowId;
  const resolvedVersion = searchParams.get('version') ?? undefined;
  const { getWorkflow, upsertWorkflow, deleteWorkflow } = useWorkflowState();
  const { openModal } = useModal();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  const [allowedDomains, setAllowedDomains] = useState<string[]>([]);
  const [isInspectorOpen, setInspectorOpen] = useState(false);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);

  useEffect(() => {
    if (!resolvedWorkflowId) {
      navigate('/workflows');
      return;
    }

    const existing = getWorkflow(resolvedWorkflowId);
    if (!existing) {
      navigate('/workflows');
      return;
    }

    setWorkflow(existing);
    setAllowedDomains([]);
    setSelectedNodeId((prev) =>
      prev && existing.nodes.some((candidate) => candidate.id === prev)
        ? prev
        : existing.startNodeId
    );
    setInspectorOpen(false);

    if (workflowId && !queryWorkflowId) {
      navigate(`/agent-builder/edit?version=${existing.status}&workflow=${existing.id}`, {
        replace: true,
      });
    }
  }, [resolvedWorkflowId, getWorkflow, navigate]);

  const commit = (next: Workflow) => {
    setWorkflow(next);
    upsertWorkflow(next);
    navigate(`/agent-builder/edit?version=${next.status}&workflow=${next.id}`, { replace: true });
  };

  const handleUpdate = (updater: (current: Workflow) => Workflow) => {
    setWorkflow((prev) => {
      if (!prev) {
        return prev;
      }
      const next = updater(prev);
      upsertWorkflow(next);

      // Show autosave indicator
      setShowSaveIndicator(true);
      setTimeout(() => setShowSaveIndicator(false), 2000);

      return next;
    });
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Delete key - delete selected node
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        handleDeleteNode(selectedNodeId);
      }
      // Escape key - deselect
      if (e.key === 'Escape') {
        setSelectedNodeId(undefined);
        setInspectorOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId]);

  const handleCreateNode = (kind: NodeKind, position: { x: number; y: number }) => {
    if (!workflow) {
      return;
    }

    const newNode = createNode(kind, position);
    handleUpdate((current) => ({
      ...addNodeToWorkflow(current, newNode),
    }));
    setSelectedNodeId(newNode.id);
  };

  const handleMoveNode = (id: string, position: { x: number; y: number }) => {
    handleUpdate((current) => updateNodePosition(current, id, position));
  };

  const handleSelectNode = (id: string) => {
    setSelectedNodeId(id);
    setInspectorOpen(true);
  };

  const selectedNode = useMemo(() => {
    if (!workflow || !selectedNodeId) {
      return undefined;
    }
    return workflow.nodes.find((node) => node.id === selectedNodeId);
  }, [workflow, selectedNodeId]);

  const handleUpdateNode = (node: WorkflowNode) => {
    handleUpdate((current) => updateNode(current, node));
  };

  const handleDeleteNode = (id: string) => {
    if (!workflow) {
      return;
    }

    if (id === workflow.startNodeId) {
      return;
    }

    handleUpdate((current) => removeNodeFromWorkflow(current, id));
    setSelectedNodeId(undefined);
  };

  const handleOpenSettings = () => {
    if (!workflow) {
      return;
    }

    openModal('workflowSettings', {
      workflow,
      onSave: (updated: Workflow) => commit(updated),
    });
  };

  const handleOpenShare = () => {
    if (!workflow) {
      return;
    }

    openModal('shareCode', {
      workflowId: workflow.id,
      currentVersion: `version="${workflow.status}"`,
      allowedDomains,
      onAddDomain: (domain: string) =>
        setAllowedDomains((prev) => Array.from(new Set([...prev, domain]))),
    });
  };

  if (!workflow) {
    return (
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="flex flex-1 items-center justify-center text-slate-400">
          Loading workflow…
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <header className="flex items-center justify-between border-b-2 border-surface-border bg-[rgb(var(--color-surface-muted))] px-6 py-4 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[rgb(var(--color-text-primary))]">{workflow.title}</h1>
            <Badge tone={workflow.status === 'draft' ? 'warning' : 'success'}>{workflow.status}</Badge>
          </div>
          <div className="h-5 w-px bg-surface-border" />
          <span className="text-xs font-medium text-[rgb(var(--color-text-tertiary))]">
            Updated {new Date(workflow.updatedAt).toLocaleDateString()}
          </span>
          {showSaveIndicator && (
            <div className="flex items-center gap-2 text-xs text-green-500 animate-fade-in">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Saved</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="gap-1.5 text-sm" onClick={handleOpenSettings}>
            <Icon name="edit" className="h-3.5 w-3.5" />
            Settings
          </Button>
          <Button variant="secondary" className="gap-1.5 text-sm" onClick={handleOpenShare}>
            <Icon name="share" className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button variant="primary" className="gap-1.5 text-sm">
            <Icon name="play" className="h-3.5 w-3.5" />
            Test
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <PalettePanel
          onCreate={(kind) =>
            handleCreateNode(kind, {
              x: 160,
              y: 120 + workflow.nodes.length * 60,
            })
          }
        />
        <WorkflowCanvas
          workflow={workflow}
          selectedNodeId={selectedNodeId}
          onSelectNode={handleSelectNode}
          onCreateNode={handleCreateNode}
          onMoveNode={handleMoveNode}
          onUpdateNode={handleUpdateNode}
        />
        <InspectorPanel
          workflow={workflow}
          node={selectedNode}
          onUpdate={handleUpdateNode}
          onDelete={handleDeleteNode}
          isOpen={isInspectorOpen}
          onClose={() => setInspectorOpen(false)}
        />
      </div>

      <footer className="flex items-center justify-between border-t-2 border-surface-border bg-[rgb(var(--color-surface-muted))] px-8 py-3 text-xs text-[rgb(var(--color-text-tertiary))]">
        <span className="font-medium">ID: {workflow.id}</span>
        <div className="flex items-center gap-4">
          <button
            className="font-medium text-rose-500 transition hover:text-rose-400 hover:underline"
            onClick={() => {
              deleteWorkflow(workflow.id);
              navigate('/workflows');
            }}
          >
            Delete workflow
          </button>
          <div className="h-4 w-px bg-surface-border" />
          <span className="font-medium">Created {new Date(workflow.createdAt).toLocaleDateString()}</span>
        </div>
      </footer>
    </div>
  );
};

export default BuilderPage;
