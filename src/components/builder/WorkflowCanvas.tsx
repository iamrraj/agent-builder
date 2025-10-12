import { useCallback, useRef, useState } from 'react';
import { NodeKind } from '../../types/workflow';
import { WorkflowCanvasProps } from './canvas/types';
import ZoomControls from './canvas/ZoomControls';
import ConnectionLines from './canvas/ConnectionLines';
import WorkflowNode from './canvas/WorkflowNode';
import { useCanvasInteractions } from './canvas/useCanvasInteractions';
import { useConnections } from './canvas/useConnections';

const WorkflowCanvas = ({
  workflow,
  selectedNodeId,
  onSelectNode,
  onCreateNode,
  onMoveNode,
  onUpdateNode,
}: WorkflowCanvasProps) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const registerNode = useCallback((id: string, element: HTMLDivElement | null) => {
    nodeRefs.current[id] = element;
  }, []);

  // Canvas interactions (zoom, pan, drag, resize)
  const {
    handleCanvasPointerDown,
    handlePointerDown,
    handlePointerUp,
    handleResizeStart,
  } = useCanvasInteractions({
    canvasRef,
    zoom,
    pan,
    setZoom,
    setPan,
    onMoveNode,
    onUpdateNode,
    nodes: workflow.nodes,
  });

  // Connection management
  const {
    lines,
    connectingLine,
    hoveredLine,
    setHoveredLine,
    handleDeleteConnection,
    handleConnectionStart,
    handleConnectionEnd,
  } = useConnections({
    workflow,
    nodeRefs,
    canvasRef,
    zoom,
    pan,
    onUpdateNode,
  });

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(2, prev + 0.1));
  const handleZoomOut = () => setZoom(prev => Math.max(0.5, prev - 0.1));
  const handleZoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // Drag and drop from palette
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const kind = event.dataTransfer.getData('application/x-node-kind') as NodeKind;
    if (!kind) return;

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const position = {
      x: (event.clientX - canvasRect.left - pan.x) / zoom - 120,
      y: (event.clientY - canvasRect.top - pan.y) / zoom - 40,
    };

    onCreateNode(kind, position);
  };

  return (
    <div
      className="relative h-full flex-1 overflow-hidden bg-[rgb(var(--color-canvas-bg))]"
      ref={canvasRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onPointerDown={handleCanvasPointerDown}
      style={{ cursor: 'grab' }}
    >
      <ZoomControls
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
      />

      <div
        className="relative min-h-[2000px] min-w-[3000px] canvas-background"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_rgb(var(--color-canvas-grid))_1px,_transparent_0)] bg-[length:20px_20px] canvas-background pointer-events-none" />

        <ConnectionLines
          lines={lines}
          connectingLine={connectingLine}
          hoveredLine={hoveredLine}
          onHoverLine={setHoveredLine}
          onDeleteConnection={handleDeleteConnection}
        />

        {workflow.nodes.map((node) => (
          <WorkflowNode
            key={node.id}
            node={node}
            isSelected={selectedNodeId === node.id}
            isEditing={editingNote === node.id}
            onSelect={() => onSelectNode(node.id)}
            onUpdate={onUpdateNode!}
            onStartEdit={() => setEditingNote(node.id)}
            onEndEdit={() => setEditingNote(null)}
            onPointerDown={handlePointerDown(node.id, node)}
            onPointerUp={handlePointerUp}
            onConnectionStart={handleConnectionStart(node.id)}
            onConnectionEnd={handleConnectionEnd(node.id)}
            onResizeStart={handleResizeStart(node.id, node.size)}
            registerRef={(el) => registerNode(node.id, el)}
          />
        ))}
      </div>
    </div>
  );
};

export default WorkflowCanvas;
