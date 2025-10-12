import { NodeKind, Workflow, WorkflowNode } from '../../../types/workflow';

export interface WorkflowCanvasProps {
  workflow: Workflow;
  selectedNodeId?: string;
  onSelectNode(id: string): void;
  onCreateNode(kind: NodeKind, position: { x: number; y: number }): void;
  onMoveNode(id: string, position: { x: number; y: number }): void;
  onUpdateNode?(node: WorkflowNode): void;
}

export interface ConnectionLine {
  id: string;
  sourceId: string;
  targetId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PanState {
  x: number;
  y: number;
}

export const iconByKind: Record<string, 'agent' | 'branch' | 'grid' | 'workflow' | 'draft' | 'clipboard' | 'shield' | 'loop'> = {
  start: 'workflow',
  agent: 'agent',
  ifElse: 'branch',
  end: 'draft',
  note: 'clipboard',
  userApproval: 'clipboard',
  fileSearch: 'grid',
  guardrails: 'shield',
  mcp: 'workflow',
  while: 'loop',
  transform: 'grid',
  setState: 'grid',
};
