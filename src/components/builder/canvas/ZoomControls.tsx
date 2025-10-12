interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
}

const ZoomControls = ({ zoom, onZoomIn, onZoomOut, onZoomReset }: ZoomControlsProps) => {
  return (
    <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-2 bg-surface-muted border border-surface-border rounded-lg shadow-lg p-2">
      <button
        onClick={onZoomIn}
        className="w-8 h-8 flex items-center justify-center text-[rgb(var(--color-text-primary))] hover:bg-surface-hover rounded transition"
        title="Zoom In (Ctrl + Scroll)"
      >
        <span className="text-lg font-bold">+</span>
      </button>
      <button
        onClick={onZoomReset}
        className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-[rgb(var(--color-text-secondary))] hover:bg-surface-hover rounded transition"
        title="Reset Zoom"
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        onClick={onZoomOut}
        className="w-8 h-8 flex items-center justify-center text-[rgb(var(--color-text-primary))] hover:bg-surface-hover rounded transition"
        title="Zoom Out (Ctrl + Scroll)"
      >
        <span className="text-lg font-bold">−</span>
      </button>
    </div>
  );
};

export default ZoomControls;
