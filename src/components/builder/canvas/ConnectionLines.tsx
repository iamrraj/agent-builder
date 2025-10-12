import { ConnectionLine } from './types';

interface ConnectionLinesProps {
  lines: ConnectionLine[];
  connectingLine: { x1: number; y1: number; x2: number; y2: number } | null;
  hoveredLine: string | null;
  onHoverLine: (id: string | null) => void;
  onDeleteConnection: (sourceId: string, targetId: string) => void;
}

const ConnectionLines = ({
  lines,
  connectingLine,
  hoveredLine,
  onHoverLine,
  onDeleteConnection,
}: ConnectionLinesProps) => {
  return (
    <svg className="absolute inset-0" style={{ width: '100%', height: '100%' }}>
      {lines.map((line) => (
        <g key={line.id}>
          {/* Invisible wider path for easier clicking */}
          <path
            d={`M${line.x1},${line.y1} C ${(line.x1 + line.x2) / 2},${line.y1} ${(line.x1 + line.x2) / 2},${line.y2} ${line.x2},${line.y2}`}
            stroke="transparent"
            strokeWidth={20}
            fill="none"
            className="cursor-pointer"
            onPointerEnter={() => onHoverLine(line.id)}
            onPointerLeave={() => onHoverLine(null)}
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Delete this connection?')) {
                onDeleteConnection(line.sourceId, line.targetId);
              }
            }}
          />
          {/* Visible path */}
          <path
            d={`M${line.x1},${line.y1} C ${(line.x1 + line.x2) / 2},${line.y1} ${(line.x1 + line.x2) / 2},${line.y2} ${line.x2},${line.y2}`}
            stroke={hoveredLine === line.id ? 'rgba(59,130,246,0.9)' : 'rgba(59,130,246,0.5)'}
            strokeWidth={hoveredLine === line.id ? 3 : 2.5}
            fill="none"
            className="pointer-events-none"
          />
          <circle cx={line.x2} cy={line.y2} r={5} fill="rgba(59,130,246,0.9)" className="pointer-events-none" />
        </g>
      ))}
      {connectingLine && (
        <path
          d={`M${connectingLine.x1},${connectingLine.y1} C ${(connectingLine.x1 + connectingLine.x2) / 2},${connectingLine.y1} ${(connectingLine.x1 + connectingLine.x2) / 2},${connectingLine.y2} ${connectingLine.x2},${connectingLine.y2}`}
          stroke="rgba(59,130,246,0.7)"
          strokeWidth={2.5}
          strokeDasharray="6,4"
          fill="none"
        />
      )}
    </svg>
  );
};

export default ConnectionLines;
