import clsx from 'clsx';
import { WorkflowNode as WorkflowNodeType } from '../../../types/workflow';
import Icon from '../../Icon';
import { iconByKind } from './types';

interface WorkflowNodeProps {
  node: WorkflowNodeType;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onUpdate: (node: WorkflowNodeType) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onConnectionStart: (e: React.PointerEvent<HTMLDivElement>) => void;
  onConnectionEnd: (e: React.PointerEvent<HTMLDivElement>) => void;
  onResizeStart: (e: React.PointerEvent<HTMLDivElement>) => void;
  registerRef: (element: HTMLDivElement | null) => void;
}

const WorkflowNode = ({
  node,
  isSelected,
  isEditing,
  onSelect,
  onUpdate,
  onStartEdit,
  onEndEdit,
  onPointerDown,
  onPointerUp,
  onConnectionStart,
  onConnectionEnd,
  onResizeStart,
  registerRef,
}: WorkflowNodeProps) => {
  const icon = iconByKind[node.kind] ?? 'grid';
  const label = node.title || node.kind;
  const isNote = node.kind === 'note';

  const nodeStyle: React.CSSProperties = {
    left: node.position.x,
    top: node.position.y,
    ...(node.size && {
      width: node.size.width,
      height: node.size.height,
    }),
  };

  return (
    <div
      ref={registerRef}
      className={clsx(
        'absolute cursor-grab select-none rounded-lg border transition-all duration-150',
        isNote
          ? 'bg-[rgb(var(--color-note-bg))] border-[rgb(var(--color-note-border))] shadow-sm hover:shadow-md'
          : 'bg-surface-muted border-surface-border shadow-sm hover:shadow-md hover:border-sky-400',
        !node.size && (isNote ? 'w-52' : 'w-44'),
        isSelected ? 'ring-2 ring-sky-500 ring-offset-1' : ''
      )}
      style={nodeStyle}
      onClick={() => !isEditing && onSelect()}
      onPointerDown={!isEditing ? onPointerDown : undefined}
      onPointerUp={onPointerUp}
    >
      {/* Connection dots - input dot for all nodes, output dot only for non-note nodes */}
      <div
        className={`absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 z-20 cursor-pointer hover:scale-125 transition-all ${
          isNote ? 'border-[rgb(var(--color-note-border))] bg-[rgb(var(--color-note-bg))]' : 'border-sky-400 bg-surface'
        }`}
        onPointerDown={(e) => { e.stopPropagation(); }}
        onPointerUp={onConnectionEnd}
      />
      {!isNote && (
        <div
          className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-sky-400 bg-sky-400 z-20 cursor-pointer hover:scale-125 transition-all"
          onPointerDown={onConnectionStart}
        />
      )}

      <div className={clsx(!isNote && 'py-2')}>
        {isNote ? (
          <div className="relative p-2 pb-1">
            <textarea
              className="w-full bg-transparent border-none outline-none text-sm leading-snug text-[rgb(var(--color-note-text))] placeholder-[rgb(var(--color-note-text-secondary))]/50 resize-none"
              placeholder="Type your note..."
              value={node.description || ''}
              rows={3}
              onChange={(e) => {
                e.stopPropagation();
                onUpdate({ ...node, description: e.target.value });
              }}
              onClick={(e) => {
                e.stopPropagation();
                onStartEdit();
              }}
              onBlur={onEndEdit}
            />
            {/* Resize handle for notes */}
            <div
              className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize group"
              onPointerDown={onResizeStart}
            >
              <div className="absolute bottom-0.5 right-0.5 w-3 h-3 border-r-2 border-b-2 border-[rgb(var(--color-note-border))] opacity-30 group-hover:opacity-70 transition" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="flex-shrink-0 rounded-md bg-sky-500/10 p-1.5 text-sky-400">
              <Icon name={icon} className="h-4 w-4" />
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-[rgb(var(--color-text-primary))] truncate">{label}</h3>
              {isSelected && node.description && (
                <p className="mt-0.5 text-xs text-[rgb(var(--color-text-tertiary))] line-clamp-1">{node.description}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowNode;
