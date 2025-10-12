import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { WorkflowNode } from '../../../types/workflow';
import { PanState } from './types';

interface UseCanvasInteractionsProps {
  canvasRef: React.RefObject<HTMLDivElement>;
  zoom: number;
  pan: PanState;
  setZoom: (zoom: number | ((prev: number) => number)) => void;
  setPan: (pan: PanState) => void;
  onMoveNode: (id: string, position: { x: number; y: number }) => void;
  onUpdateNode?: (node: WorkflowNode) => void;
  nodes: WorkflowNode[];
}

export const useCanvasInteractions = ({
  canvasRef,
  zoom,
  pan,
  setZoom,
  setPan,
  onMoveNode,
  onUpdateNode,
  nodes,
}: UseCanvasInteractionsProps) => {
  const draggingRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const resizingRef = useRef<{ id: string; startWidth: number; startHeight: number; startX: number; startY: number } | null>(null);
  const panningRef = useRef<{ startX: number; startY: number; initialPanX: number; initialPanY: number } | null>(null);

  // Zoom with mouse wheel
  const handleWheel = useCallback((event: WheelEvent) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const delta = -event.deltaY * 0.01;
      setZoom((prev) => Math.min(Math.max(0.5, prev + delta), 2));
    }
  }, [setZoom]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [canvasRef, handleWheel]);

  // Canvas panning
  const handleCanvasPointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget || (event.target as HTMLElement).classList.contains('canvas-background')) {
      event.preventDefault();
      panningRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        initialPanX: pan.x,
        initialPanY: pan.y,
      };
      (event.currentTarget as HTMLElement).style.cursor = 'grabbing';
    }
  }, [pan]);

  // Node dragging
  const handlePointerDown = useCallback((id: string, node: WorkflowNode) => (event: React.PointerEvent<HTMLDivElement>) => {
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const nodeX = node.position.x * zoom + pan.x;
    const nodeY = node.position.y * zoom + pan.y;

    draggingRef.current = {
      id,
      offsetX: (event.clientX - canvasRect.left - nodeX) / zoom,
      offsetY: (event.clientY - canvasRect.top - nodeY) / zoom,
    };

    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
  }, [canvasRef, zoom, pan]);

  const handlePointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    (event.target as HTMLElement).releasePointerCapture?.(event.pointerId);
    draggingRef.current = null;
  }, []);

  // Resize handling
  const handleResizeStart = useCallback((nodeId: string, currentSize?: { width: number; height: number }) => (e: React.PointerEvent) => {
    e.stopPropagation();
    resizingRef.current = {
      id: nodeId,
      startWidth: currentSize?.width || 208,
      startHeight: currentSize?.height || 60,
      startX: e.clientX,
      startY: e.clientY,
    };
  }, []);

  // Global pointer move handler
  useLayoutEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (panningRef.current) {
        const deltaX = event.clientX - panningRef.current.startX;
        const deltaY = event.clientY - panningRef.current.startY;
        setPan({
          x: panningRef.current.initialPanX + deltaX,
          y: panningRef.current.initialPanY + deltaY,
        });
        return;
      }

      if (draggingRef.current && canvasRef.current) {
        const { id, offsetX, offsetY } = draggingRef.current;
        const rect = canvasRef.current.getBoundingClientRect();

        const x = (event.clientX - rect.left - pan.x) / zoom - offsetX;
        const y = (event.clientY - rect.top - pan.y) / zoom - offsetY;

        onMoveNode(id, {
          x: Math.max(0, x),
          y: Math.max(0, y),
        });
      }

      if (resizingRef.current && canvasRef.current) {
        const { id, startWidth, startHeight, startX, startY } = resizingRef.current;
        const deltaX = (event.clientX - startX) / zoom;
        const deltaY = (event.clientY - startY) / zoom;

        const newWidth = Math.max(150, startWidth + deltaX);
        const newHeight = Math.max(60, startHeight + deltaY);

        const node = nodes.find(n => n.id === id);
        if (node && onUpdateNode) {
          onUpdateNode({
            ...node,
            size: { width: newWidth, height: newHeight }
          });
        }
      }
    };

    const handlePointerUpGlobal = () => {
      draggingRef.current = null;
      resizingRef.current = null;
      if (panningRef.current && canvasRef.current) {
        canvasRef.current.style.cursor = 'default';
      }
      panningRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUpGlobal);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUpGlobal);
    };
  }, [canvasRef, zoom, pan, onMoveNode, onUpdateNode, nodes, setPan]);

  return {
    handleCanvasPointerDown,
    handlePointerDown,
    handlePointerUp,
    handleResizeStart,
  };
};
