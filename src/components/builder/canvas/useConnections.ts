import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Workflow, WorkflowNode } from '../../../types/workflow';
import { ConnectionLine } from './types';

interface UseConnectionsProps {
  workflow: Workflow;
  nodeRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  canvasRef: React.RefObject<HTMLDivElement>;
  zoom: number;
  pan: { x: number; y: number };
  onUpdateNode?: (node: WorkflowNode) => void;
}

export const useConnections = ({
  workflow,
  nodeRefs,
  canvasRef,
  zoom,
  pan,
  onUpdateNode,
}: UseConnectionsProps) => {
  const [lines, setLines] = useState<ConnectionLine[]>([]);
  const [connectingFrom, setConnectingFrom] = useState<{ nodeId: string; x: number; y: number } | null>(null);
  const [connectingLine, setConnectingLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);

  // Refresh connection lines
  const refreshConnections = useCallback(() => {
    const connections: ConnectionLine[] = [];

    workflow.nodes.forEach((node) => {
      node.nextIds.forEach((targetId) => {
        const targetNode = workflow.nodes.find(n => n.id === targetId);
        if (!targetNode) return;

        const sourceEl = nodeRefs.current[node.id];
        const targetEl = nodeRefs.current[targetId];
        if (!sourceEl || !targetEl) return;

        const sourceRect = sourceEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        const sourceWidth = sourceRect.width;
        const sourceHeight = sourceRect.height;
        const dotOffset = 6;

        connections.push({
          id: `${node.id}-${targetId}`,
          sourceId: node.id,
          targetId: targetId,
          x1: node.position.x + sourceWidth + dotOffset,
          y1: node.position.y + sourceHeight / 2,
          x2: targetNode.position.x - dotOffset,
          y2: targetNode.position.y + targetRect.height / 2,
        });
      });
    });

    setLines(connections);
  }, [workflow.nodes, nodeRefs]);

  useLayoutEffect(() => {
    refreshConnections();
  }, [refreshConnections]);

  // Delete connection
  const handleDeleteConnection = useCallback((sourceId: string, targetId: string) => {
    const sourceNode = workflow.nodes.find(n => n.id === sourceId);
    if (sourceNode) {
      const updated = { ...sourceNode, nextIds: sourceNode.nextIds.filter(id => id !== targetId) };
      onUpdateNode?.(updated);
    }
  }, [workflow.nodes, onUpdateNode]);

  // Start creating connection
  const handleConnectionStart = useCallback((nodeId: string) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const x = (e.clientX - canvasRect.left - pan.x) / zoom;
    const y = (e.clientY - canvasRect.top - pan.y) / zoom;
    setConnectingFrom({ nodeId, x, y });
    setConnectingLine({ x1: x, y1: y, x2: x, y2: y });
  }, [canvasRef, pan, zoom]);

  // Move connecting line
  const handleConnectionMove = useCallback((e: PointerEvent) => {
    if (!connectingFrom || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - canvasRect.left - pan.x) / zoom;
    const y = (e.clientY - canvasRect.top - pan.y) / zoom;

    setConnectingLine({
      x1: connectingFrom.x,
      y1: connectingFrom.y,
      x2: x,
      y2: y,
    });
  }, [connectingFrom, canvasRef, pan, zoom]);

  // End connection
  const handleConnectionEnd = useCallback((targetNodeId?: string) => (e: React.PointerEvent) => {
    if (connectingFrom && targetNodeId && targetNodeId !== connectingFrom.nodeId) {
      const sourceNode = workflow.nodes.find(n => n.id === connectingFrom.nodeId);
      if (sourceNode && !sourceNode.nextIds.includes(targetNodeId)) {
        const updated = { ...sourceNode, nextIds: [...sourceNode.nextIds, targetNodeId] };
        onUpdateNode?.(updated);
      }
    }
    setConnectingFrom(null);
    setConnectingLine(null);
  }, [connectingFrom, workflow.nodes, onUpdateNode]);

  // Listen to connection drag
  useLayoutEffect(() => {
    if (!connectingFrom) return;

    window.addEventListener('pointermove', handleConnectionMove);
    window.addEventListener('pointerup', () => {
      setConnectingFrom(null);
      setConnectingLine(null);
    });

    return () => {
      window.removeEventListener('pointermove', handleConnectionMove);
    };
  }, [connectingFrom, handleConnectionMove]);

  return {
    lines,
    connectingLine,
    hoveredLine,
    setHoveredLine,
    handleDeleteConnection,
    handleConnectionStart,
    handleConnectionEnd,
  };
};
