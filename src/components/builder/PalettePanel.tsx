import Icon from '../Icon';
import { NodeKind } from '../../types/workflow';

interface PalettePanelProps {
  onCreate(kind: NodeKind): void;
}

type PaletteIcon = 'agent' | 'branch' | 'clipboard' | 'draft' | 'grid' | 'workflow' | 'shield' | 'loop';

const paletteGroups: Array<{
  title: string;
  items: Array<{ kind: NodeKind; label: string; description: string; icon: PaletteIcon }>;
}> = [
  {
    title: 'Core',
    items: [
      { kind: 'agent', label: 'Agent', description: 'Call the model with instructions.', icon: 'agent' },
      { kind: 'end', label: 'End', description: 'Finish the workflow.', icon: 'draft' },
      { kind: 'note', label: 'Note', description: 'Add context for collaborators.', icon: 'clipboard' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { kind: 'fileSearch', label: 'File search', description: 'Retrieve knowledge snippets.', icon: 'grid' },
      { kind: 'guardrails', label: 'Guardrails', description: 'Apply policy checks.', icon: 'shield' },
      { kind: 'mcp', label: 'MCP', description: 'Model Context Protocol tool.', icon: 'branch' },
    ],
  },
  {
    title: 'Logic',
    items: [
      { kind: 'ifElse', label: 'If / else', description: 'Branch with conditions.', icon: 'branch' },
      { kind: 'while', label: 'While', description: 'Loop with a condition.', icon: 'loop' },
      { kind: 'userApproval', label: 'User approval', description: 'Pause for review.', icon: 'clipboard' },
    ],
  },
  {
    title: 'Data',
    items: [
      { kind: 'transform', label: 'Transform', description: 'Shape data outputs.', icon: 'grid' },
      { kind: 'setState', label: 'Set state', description: 'Store values for later.', icon: 'draft' },
    ],
  },
];

const PalettePanel = ({ onCreate }: PalettePanelProps) => {
  const handleDragStart = (kind: NodeKind) => (event: React.DragEvent) => {
    event.dataTransfer.setData('application/x-node-kind', kind);
    event.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="w-64 border-r border-surface-border bg-[rgb(var(--color-surface-muted))] p-4">
      <div className="flex h-full flex-col overflow-hidden">
        <h2 className="text-base font-bold text-[rgb(var(--color-text-primary))] mb-1">Components</h2>
        <p className="text-xs text-[rgb(var(--color-text-tertiary))] mb-4">Drag and drop to canvas</p>
        <div className="flex-1 space-y-6 overflow-y-auto pr-2 scrollbar-thin">
        {paletteGroups.map((group) => (
          <section key={group.title} className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[rgb(var(--color-text-tertiary))] px-2">
              {group.title}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => (
                <button
                  key={item.kind}
                  draggable
                  onDragStart={handleDragStart(item.kind)}
                  onClick={() => onCreate(item.kind)}
                  className="group flex w-full items-center gap-3 rounded-xl border-2 border-transparent bg-[rgb(var(--color-node-bg))] px-3 py-3 text-left transition-all duration-150 hover:border-blue-400/50 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-2.5 text-blue-500 group-hover:from-blue-500/30 group-hover:to-blue-600/30 transition-all">
                    <Icon name={item.icon} className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-[rgb(var(--color-text-primary))]">{item.label}</div>
                    <div className="text-xs text-[rgb(var(--color-text-tertiary))] leading-tight mt-0.5">{item.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
        </div>
      </div>
    </aside>
  );
};

export default PalettePanel;
