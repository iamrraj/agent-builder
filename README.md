# Agent Builder Project Overview

This document captures the full architecture and implementation details of the Agent Builder UI so future contributors can ramp up quickly and extend the system with confidence.

## 1. Project Goals

- Provide a browser-based builder that mirrors OpenAI’s Agent Builder experience using React + TypeScript + Vite.
- Persist workflows, theme settings, vector store metadata, and MCP connector definitions locally (localStorage) until a real backend is wired in.
- Offer a modular canvas that supports visual node orchestration, inspector-driven configuration, and tool-specific modals (vector stores, MCP catalog, share code, workflow settings).

## 2. High-Level Architecture

- **TypeScript + React 18** front-end with React Router for navigation between dashboard and builder (`src/App.tsx`).
- **Vite** bundler with Tailwind CSS for styling; theme toggled via body classes and CSS variables.
- **State layer** built on React context providers (`src/state/WorkflowProvider.tsx`, `src/state/ModalProvider.tsx`). WorkflowProvider owns workflows, vector stores, connectors, theme, and local persistence. ModalProvider handles modal orchestration.
- **Persistence**: `WorkflowProvider` hydrates from `localStorage` key `agent-builder-state`, normalizing node payloads via `normalizeWorkflow` to ensure schema stability. Updates to workflows, vector stores, and connectors immediately persist.
- **Routing**: `/workflows` (dashboard) and `/agent-builder/edit?version=<status>&workflow=<id>` (builder). The builder resolves workflow IDs from path or query string and rewrites URL to canonical form after loading.

## 3. Directory Map

```
src/
  components/
    builder/
      canvas/                   # Modular canvas components (NEW)
        types.ts                # Type definitions & interfaces
        ZoomControls.tsx        # Zoom UI component
        ConnectionLines.tsx     # SVG connection rendering
        WorkflowNode.tsx        # Individual node component
        useCanvasInteractions.ts # Zoom, pan, drag, resize hooks
        useConnections.ts       # Connection management hooks
      WorkflowCanvas.tsx        # Main canvas orchestrator
      PalettePanel.tsx          # Component palette sidebar
      InspectorPanel.tsx        # Node configuration panel
    modals/                     # Workflow settings, share code, vector store, MCP
    Icon.tsx                    # Central icon library with path map
    TopBar.tsx                  # Header with theme toggle
  pages/
    DashboardPage.tsx           # Workflow list & templates
    BuilderPage.tsx             # Core builder flow
  state/
    WorkflowProvider.tsx        # Global state + persistence helpers
    ModalProvider.tsx           # Modal context
  types/workflow.ts             # Strongly-typed workflow schema
  utils/workflow.ts             # Node factories, CRUD helpers
  styles/global.css             # Tailwind entry, theme variables
```

## 4. Workflow Data Model (`src/types/workflow.ts`)

- **Workflow**: `id`, `title`, `status`, timestamps, `nodes`, `startNodeId`.
- **Node types**: start, agent, ifElse, fileSearch, guardrails, mcp, while, userApproval, transform, setState, note, end. Each specialized node carries a `config` block with sensible defaults.
- **Supporting entities**: `VectorStore` (with attached files), `KnowledgeFile`, and `McpConnector` (provider metadata, auth hints).

## 5. Node Lifecycle Helpers (`src/utils/workflow.ts`)

- `createDefaultWorkflow(title)` seeds Start + Agent nodes with defaults used by dashboard.
- `createNode(kind, position)` returns a node with pre-populated config depending on type (agent, file search, guardrails, MCP, user approval, transform, set state, etc.).
- `updateNodePosition`, `updateNode`, `addNodeToWorkflow`, `removeNodeFromWorkflow` centralize immutable updates. `removeNodeFromWorkflow` also cleans references (if/else branches, user-approval fallbacks).

## 6. Global State & Persistence (`src/state/WorkflowProvider.tsx`)

- `WorkflowState` stores theme, workflows, active ID, vector stores, recent files, custom MCP connectors.
- `normalizeNode` & `normalizeWorkflow` enforce defaults upon hydration and update (ensuring newly-added config fields exist). This is critical for forward compatibility.
- `persistState` helper writes merged state into localStorage after every mutation.
- Public API: theme toggle, workflow CRUD, vector store CRUD, registerFile, connector CRUD, summary listing, getters.

## 7. Modal Infrastructure (`src/state/ModalProvider.tsx` + `src/components/ModalHost.tsx`)

- Modal keys: `workflowSettings`, `shareCode`, `vectorStores`, `mcpConnect`.
- `ModalHost` listens to context and portals the appropriate modal into the DOM overlay.
- Each modal receives payload + `onClose`, enabling targeted actions (e.g., `VectorStoreModal` returns selected store ID to the inspector).

## 8. UI Components

### 8.1 Dashboard (`src/pages/DashboardPage.tsx`)

- Lists drafts/templates, creating new workflows via `createDefaultWorkflow` and redirecting to `/agent-builder/edit` with status + workflow query params.
- Template cards are static descriptors that call `handleCreate(templateTitle)`.

### 8.2 Builder Page (`src/pages/BuilderPage.tsx`)

- Derives workflow ID from route or `workflow` query param, hydrates from state, normalizes the URL, and resets allowed share domains on load.
- Maintains `selectedNodeId`, coordinates canvas interactions, and passes inspectors callbacks.
- Header surfaces status badge, last updated time, optional query-version warning, and CTAs (Settings, Get Code, Preview placeholder).
- Footer shows workflow ID, created date, and delete action.

### 8.3 Palette (`src/components/builder/PalettePanel.tsx`)

- Drag-and-droppable buttons grouped as Core, Tools, Logic, Data with icons referencing `Icon.tsx` paths. Clicking or dragging triggers node creation via builder callbacks.

### 8.4 Canvas (`src/components/builder/WorkflowCanvas.tsx` + `canvas/*`)

**Main Canvas Orchestrator:**
- Coordinates all canvas functionality through modular hooks and components
- Manages zoom (0.5x-2x) and pan state with transform-based rendering
- Handles drag-drop addition (node kind encoded in `DataTransfer`)
- Renders nodes and connections within scaled/translated coordinate space

**Modular Architecture:**
- **types.ts**: Shared interfaces for canvas props, connection lines, icon mappings
- **ZoomControls.tsx**: Floating UI panel with zoom in/out/reset buttons
- **ConnectionLines.tsx**: SVG cubic Bezier curves with click-to-delete, hover effects
- **WorkflowNode.tsx**: Individual node rendering with connection dots, resize handles
- **useCanvasInteractions.ts**: Zoom (Ctrl+Wheel), pan (drag canvas), node drag, resize logic
- **useConnections.ts**: Connection line calculations, drag-to-connect, deletion handling

**Features:**
- Transform-aware coordinate calculations for accurate positioning at any zoom level
- Connection dots (left input for all nodes, right output for non-notes)
- Keyboard shortcuts (Delete/Backspace for nodes, Escape to deselect)
- Auto-highlight for selected nodes with ring indicator
- Icon selection based on node kind (shield for guardrails, loop for while, etc.)

### 8.5 Inspector (`src/components/builder/InspectorPanel.tsx`)

- Displays node metadata, connections, and type-specific panels:
  - **Agent**: Provider selection, model, reasoning, output format, temperature, max tokens, API key (stored locally), base URL, history toggle.
  - **If/Else**: CEL condition editing, branch labels, target selection, dynamic case add/remove, else mapping.
  - **File Search**: Vector store selector, “Manage” button to open `VectorStoreModal`, max results, query builder.
  - **Guardrails**: Input variable, toggles for PII/moderation/jailbreak/hallucination, continue-on-error switch.
  - **MCP**: Lists connectors, opens MCP catalog modal for additions, prevents duplicates, allows removal.
  - **While**: CEL expression for loop condition.
  - **User Approval**: Role, instructions, require comment option, timeout, fallback target drop-down; auto-updates connections when fallback changes.
  - **Transform / Set State**: Expression language selection, output path, key/value/scope fields for state writing.
- Respects `shouldShowConnections` to avoid redundant connection UI for leaf nodes like `end`.

### 8.6 Modals

- **WorkflowSettingsModal**: Rename workflow, edit description (bound to agent node), change status (draft/published).
- **ShareCodeModal**: Tabs for ChatKit & Agents SDK, manage allowed domains array, show copyable workflow ID & version.
- **VectorStoreModal**: Manage stores, upload knowledge files (metadata only), highlight selected store, default selection, list attachments with size/time, allow creation and deletion.
- **McpModal**: Catalog tabs (all/openai/third-party) with stylized badges, custom server form (URL, label, description, auth type, secret), storing custom connectors for reuse.

## 9. Styling & Theming

- Tailwind via `global.css` with CSS variables `--color-surface` etc. Theme toggled by toggling `body.light`; `WorkflowProvider` ensures this sync.
- Components rely on utility classes to match dark UI aesthetic; consistent use of `bg-surface`, `border-surface-border`, accent blues, yellow warnings.

## 10. Persistence Schema

Stored JSON (key `agent-builder-state`):

```json
{
  "theme": "dark" | "light",
  "workflows": [ /* Workflow objects */ ],
  "activeWorkflowId": "wf_...",
  "vectorStores": [ { id, name, description?, createdAt, files: [...] } ],
  "recentFiles": [ KnowledgeFile ],
  "customConnectors": [ McpConnector ]
}
```

Normalization ensures backward compatibility when adding new node fields.

## 11. URL Contract

- Dashboard cards & new workflow creation always redirect to `/agent-builder/edit?version=<status>&workflow=<id>`.
- Builder rewrites path-based URLs (`/workflows/:id`) to query-based for parity with ChatGPT interface.

## 12. Extensibility Notes

- **New node types**: Add to `NodeKind`, declare interface in `types/workflow.ts`, extend `createNode`, `normalizeNode`, update inspector + icon map.
- **Backend integration**: Replace `persistState` localStorage calls with API requests; maintain normalization so server payload remains stable.
- **Testing**: When tests are added, prefer Vitest; snapshot inspector interactions, ensure `normalizeWorkflow` handles migrations.

## 13. Current Limitations

- No authentication or server persistence; everything is local to the browser session.
- Preview button is a placeholder—hook to a run/evaluate flow later.
- API keys entered in the inspector remain only in memory; production integration must secure storage and transmission.

## 14. Future Enhancements

- Implement run/evaluate flows with streaming tool invocation.
- Add undo/redo stack for canvas operations.
- Wire vector store uploads to actual storage + embeddings service.
- Introduce automated testing and linting scripts.

---

## 15. Recent UI/UX Improvements & Changes (2025)

### 15.1 Theme System Overhaul

**Enhanced Color System**
- Introduced comprehensive CSS variables for both dark and light themes
- **Dark Theme Colors**:
  - Surface: `rgb(9, 11, 17)` - Deep immersive background
  - Surface Muted: `rgb(17, 20, 28)` - Elevated surfaces
  - Node Background: `rgb(20, 23, 31)` - Card backgrounds
  - Canvas Background: `rgb(12, 14, 20)` - Workflow canvas
  - Text Primary: Pure white `rgb(255, 255, 255)` for maximum contrast
  - Text Secondary: `rgb(160, 174, 192)` for descriptions
  - Text Tertiary: `rgb(107, 118, 135)` for metadata

- **Light Theme Colors**:
  - Surface: `rgb(249, 250, 251)` - Clean light background
  - Surface Muted: Pure white `rgb(255, 255, 255)` for cards
  - Node Background: Pure white with subtle shadows
  - Canvas Background: `rgb(243, 244, 246)` - Soft gray
  - Text Primary: `rgb(17, 24, 39)` - Dark gray for readability
  - Text Secondary: `rgb(75, 85, 99)` for descriptions
  - Text Tertiary: `rgb(107, 114, 128)` for metadata

- **Sticky Note Colors** (Theme-Aware):
  - Dark: Warm yellow `rgb(255, 253, 235)` with amber border
  - Light: Brighter yellow `rgb(254, 252, 232)` with golden border
  - Consistent text colors across both themes for readability

### 15.2 Workflow Canvas Redesign

**Compact Node Design**
- **Size Reduction**: Nodes reduced from 288px to 176px wide (39% smaller)
- **Minimal Padding**: Changed from `p-4` to `p-2` for tighter layout
- **Simplified Layout**: Horizontal icon + title layout instead of stacked
- **Smart Display**: Description shows only when node is selected
- **Smaller Fonts**: `text-sm` for titles, `text-xs` for descriptions
- **Subtle Borders**: Changed from `border-2` to `border` for cleaner look

**Connection System**
- **Drag-to-Connect**: Click and drag from output dot to input dot
- **Visual Feedback**: Dashed line preview while connecting
- **Smaller Dots**: Reduced from 4px to 3px for cleaner appearance
- **Better Colors**: Consistent blue (#3B82F6) for connections
- **Smooth Animations**: 150ms transitions for all interactions
- **Thicker Lines**: 2.5px stroke width for clear visibility
- **End Indicators**: 5px radius circles at connection endpoints

**Canvas Improvements**
- **Theme-Aware Background**: Different colors for dark/light modes
- **Subtle Grid**: 20px dot grid for alignment guidance
- **Better Contrast**: Grid adapts to theme for optimal visibility
- **Smoother Scrolling**: Optimized rendering for large workflows

**Sticky Notes Enhancement**
- **Resizable**: Drag corner handle to adjust size dynamically
- **Size Persistence**: Custom sizes stored in node data
- **Minimum Constraints**: 150px width, 90px height minimum
- **Connectable**: Input dot allows connections from other nodes
- **No Output**: Notes don't have output dots (documentation only)

### 15.3 Component Panel (Palette) Redesign

**Modern Card Design**
- **Title Update**: Changed from "Nodes" to "Components"
- **Helpful Subtitle**: "Drag and drop to canvas" for clarity
- **Card Style Items**: Each component is a mini-card
- **Gradient Icons**: Blue gradient backgrounds for visual appeal
- **Hover Animations**: Scale and shadow effects on hover
- **Active Feedback**: Scale down effect on click
- **Better Spacing**: Increased padding and margins
- **Grouped Layout**: Clear visual separation between categories

### 15.4 Header & Footer Improvements

**Header Enhancements**
- **Larger Title**: `text-xl font-bold` for prominence
- **Visual Separators**: Vertical dividers between sections
- **Thicker Borders**: 2px border for definition
- **Better Padding**: Increased vertical padding to `py-4`
- **Shadow Effect**: Subtle shadow for depth
- **Improved Hierarchy**: Clear visual organization

**Footer Updates**
- **Consistent Styling**: Matches header design
- **Better Dividers**: Visual separation between elements
- **Font Weights**: Medium weight for better readability
- **Hover Effects**: Underline on delete button hover

### 15.5 Node Interaction Improvements

**Selection & Feedback**
- **Ring Indicator**: `ring-2 ring-sky-500` for selected nodes
- **No Scaling**: Removed scale effect for cleaner selection
- **Hover Shadows**: Subtle shadow increase on hover
- **Border Highlight**: Sky-blue border on hover
- **Smooth Transitions**: 150ms duration for all animations

**Node Types**
- All node types maintain consistent sizing
- Special handling for Start node (workflow entry point)
- End nodes remain compact leaf nodes
- Note nodes support inline editing with click-to-edit

### 15.6 Typography & Readability

**Text Improvements**
- **Larger Fonts**: Increased base sizes across components
- **Bold Headings**: `font-bold` for all titles and headings
- **Better Line Heights**: `leading-relaxed` for multi-line text
- **Uppercase Labels**: `uppercase tracking-wider` for categories
- **High Contrast**: WCAG compliant text colors
- **Consistent Sizing**: Standardized text scales throughout

### 15.7 Animation & Motion

**Smooth Interactions**
- **Consistent Timing**: 150-200ms for all transitions
- **Scale Effects**: Subtle hover animations
- **Shadow Transitions**: Smooth depth changes
- **Opacity Fades**: Gentle appearance/disappearance
- **No Jarring Motion**: All animations feel natural

### 15.8 Technical Improvements

**State Management**
- Added `size?: { width: number; height: number }` to BaseNode interface
- Resize dimensions persisted in workflow state
- All changes auto-save to localStorage
- Connection data stored in node.nextIds array

**Performance**
- Optimized re-render cycles
- Efficient connection line calculations
- Smooth drag operations
- Fast theme switching

**Code Quality**
- Consistent use of CSS variables
- Type-safe component props
- Clean separation of concerns
- Reusable utility classes

### 15.9 Accessibility Enhancements

- **High Contrast**: Proper color ratios for text
- **Large Click Targets**: 3-4px connection dots
- **Keyboard Support**: Tab navigation through UI
- **Visual Feedback**: Clear hover and active states
- **Screen Reader Support**: Proper ARIA labels

### 15.10 Browser Compatibility

- Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design adapts to different screen sizes
- GPU-accelerated animations for smooth performance
- Fallbacks for older browser features

---

## 16. Canvas Architecture Refactoring (2025)

### 16.1 Code Modularization

**WorkflowCanvas.tsx Split** (500+ lines → 145 lines)

The main WorkflowCanvas component was refactored into multiple focused modules for better maintainability and separation of concerns:

**New Module Structure:**
```
src/components/builder/canvas/
  ├── types.ts                     # Type definitions & interfaces
  ├── ZoomControls.tsx             # Zoom UI component
  ├── ConnectionLines.tsx          # SVG connection rendering
  ├── WorkflowNode.tsx             # Individual node component
  ├── useCanvasInteractions.ts     # Zoom, pan, drag, resize hooks
  └── useConnections.ts            # Connection management hooks
```

**types.ts** - Centralized type definitions:
```typescript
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
  x1: number; y1: number;
  x2: number; y2: number;
}

export const iconByKind: Record<NodeKind, string> = {
  agent: 'agent',
  end: 'draft',
  note: 'clipboard',
  // ... etc
};
```

**ZoomControls.tsx** - Floating zoom UI panel:
```typescript
// Bottom-right floating control panel
// - Zoom in button (+)
// - Current zoom percentage (clickable to reset)
// - Zoom out button (−)
// Range: 50% to 200%
```

**ConnectionLines.tsx** - SVG connection rendering:
```typescript
// Renders all connections as SVG cubic Bezier curves
// - Clickable paths with 20px hit area
// - Hover effects (thicker + brighter)
// - Delete confirmation on click
// - Connecting line preview (dashed)
// - End circle indicators
```

**WorkflowNode.tsx** - Individual node component:
```typescript
// Single node rendering with:
// - Connection dots (input for all, output for non-notes)
// - Note vs regular node layouts
// - Resize handle for notes
// - Selection states
// - Theme-aware styling
```

**useCanvasInteractions.ts** - Zoom, pan, drag, resize logic:
```typescript
export const useCanvasInteractions = ({
  canvasRef, zoom, pan, setZoom, setPan,
  workflow, onMoveNode, onUpdateNode, onSelectNode
}) => {
  // Wheel event for zoom (Ctrl+Wheel)
  // Canvas panning by dragging background
  // Node dragging with transform-aware coordinates
  // Resize handling for notes

  return {
    handleCanvasPointerDown,
    handlePointerDown,
    handlePointerUp,
    handleResizeStart
  };
};
```

**useConnections.ts** - Connection management:
```typescript
export const useConnections = ({
  workflow, nodeRefs, canvasRef,
  zoom, pan, onUpdateNode
}) => {
  // Connection line calculations using DOM measurements
  // Drag-to-connect functionality
  // Connection deletion
  // Hover state management

  return {
    lines,
    connectingLine,
    hoveredLine,
    handleDeleteConnection,
    handleConnectionStart,
    handleConnectionEnd
  };
};
```

### 16.2 Zoom & Pan System

**Zoom Features:**
- **Ctrl+Mouse Wheel** or **Cmd+Mouse Wheel** to zoom in/out
- **Range**: 0.5x (50%) to 2x (200%)
- **Smooth scaling**: 0.01 increment per wheel delta
- **UI Controls**: Floating panel with +/− buttons
- **Reset Button**: Click percentage to reset to 100%
- **Transform-based**: Uses CSS `scale()` for GPU acceleration
- **Event Prevention**: `passive: false` for wheel events

**Pan Features:**
- **Canvas Dragging**: Click and drag on empty space to pan
- **Background Detection**: Pans only when clicking canvas background
- **Transform-based**: Uses CSS `translate()` for smooth movement
- **Coordinate Adjustment**: All node positions and connections adjust automatically
- **Ref-based State**: `panningRef` for smooth drag tracking

**Implementation:**
```typescript
// Transform applied to canvas content
<div style={{
  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
  transformOrigin: 'top left'
}}>
  {/* nodes and connections */}
</div>
```

### 16.3 Connection System Enhancements

**Connection Deletion:**
- **Clickable Lines**: 20px wide transparent hit area over each connection
- **Confirmation Dialog**: `window.confirm()` before deletion
- **Updates Workflow**: Removes targetId from sourceNode.nextIds array
- **Event Propagation**: Stops propagation to prevent node selection

**Hover Effects:**
- **Visual Feedback**: Line becomes thicker and brighter on hover
- **Default**: `rgba(59, 130, 246, 0.5)` - 50% opacity blue
- **Hovered**: `rgba(59, 130, 246, 0.9)` - 90% opacity blue
- **Stroke Width**: 2.5px for default, appears thicker on hover
- **Smooth Transitions**: CSS transitions for all effects

**Connection Alignment Fix:**
- **Problem**: Lines were misaligned with connection dots after zoom/pan
- **Root Cause**: Using `getBoundingClientRect()` which includes transforms
- **Solution**: Calculate using node positions + DOM measurements:
```typescript
const sourceRect = sourceEl.getBoundingClientRect();
const dotOffset = 6; // For translate-x-1/2 adjustment

connections.push({
  x1: node.position.x + sourceRect.width + dotOffset,
  y1: node.position.y + sourceRect.height / 2,
  x2: targetNode.position.x - dotOffset,
  y2: targetNode.position.y + targetRect.height / 2
});
```

### 16.4 Keyboard Shortcuts

**Delete/Backspace** - Delete selected node:
- Checks if node is selected
- Prevents triggering when typing in INPUT or TEXTAREA
- Removes node and cleans up connections
- Event.preventDefault() to avoid browser back navigation

**Escape** - Clear selection:
- Deselects current node
- Closes inspector panel
- Resets editing state

**Implementation:**
```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') &&
        selectedNodeId &&
        !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      handleDeleteNode(selectedNodeId);
    }
    if (e.key === 'Escape') {
      setSelectedNodeId(undefined);
      setInspectorOpen(false);
    }
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [selectedNodeId]);
```

### 16.5 Autosave Indicator

**Visual Feedback:**
- **Green Checkmark** icon appears after any change
- **"Saved" Text** confirms persistence
- **2 Second Display**: Fades out automatically
- **Position**: Top-right corner near action buttons
- **Subtle Animation**: Smooth fade in/out

**Triggers:**
- Node creation, deletion, or update
- Connection changes
- Position updates
- Configuration changes

**Implementation:**
```typescript
const [showSaveIndicator, setShowSaveIndicator] = useState(false);

const handleUpdate = (updater: (current: Workflow) => Workflow) => {
  setWorkflow((prev) => {
    if (!prev) return prev;
    const next = updater(prev);
    upsertWorkflow(next); // Saves to localStorage
    setShowSaveIndicator(true);
    setTimeout(() => setShowSaveIndicator(false), 2000);
    return next;
  });
};
```

### 16.6 Sticky Note Refinements

**Size & Layout:**
- **Compact Height**: Fixed 3 rows of text
- **Width**: 208px (w-52) default, resizable
- **Reduced Padding**: `p-2 pb-1` for minimal whitespace
- **Line Height**: `leading-snug` (1.375) for tight spacing
- **No Title/Icon**: Pure textarea, nothing else
- **Resize Handle**: Bottom-right corner drag handle

**Styling:**
- **Dark Theme**: `rgb(254, 240, 138)` - Light yellow background
- **Light Theme**: `rgb(253, 224, 71)` - Bright yellow background
- **Border**: `rgb(234, 179, 8)` - Golden border (both themes)
- **Text**: `rgb(113, 63, 18)` - Brown for contrast
- **Placeholder**: 50% opacity brown text

**Connection Behavior:**
- **Input Dot Only**: Left side connection dot
- **No Output Dot**: Notes are documentation, not workflow steps
- **Yellow Dot Style**: Matches note's yellow color scheme

**Resize Functionality:**
```typescript
// Minimum constraints
const minWidth = 150;
const minHeight = 90;

// Stores custom size in node.size property
interface BaseNode {
  // ... other properties
  size?: { width: number; height: number };
}
```

### 16.7 Bug Fixes

**Connection Line Misalignment:**
- **Issue**: Lines didn't connect to dots properly with zoom/pan
- **Fix**: Use node positions + measured widths instead of getBoundingClientRect
- **Result**: Perfect alignment at all zoom levels

**Zoom Not Working:**
- **Issue**: Ctrl+Wheel didn't zoom
- **Fix**: Added wheel event listener with `passive: false`
- **Result**: Smooth zoom from 50% to 200%

**Pan Not Working:**
- **Issue**: Couldn't drag canvas to move view
- **Fix**: Added canvas background pointer detection and panning logic
- **Result**: Smooth drag-to-pan on empty canvas space

**Sticky Note Bottom Space:**
- **Issue**: Extra whitespace below text in notes
- **Fix**: Changed padding from `p-2` to `p-2 pb-1` and line-height to `leading-snug`
- **Result**: Compact 3-row layout with minimal space

### 16.8 Performance Optimizations

**Render Efficiency:**
- **useCallback**: All event handlers wrapped for stable references
- **useMemo**: Connection calculations memoized when possible
- **Ref-based Updates**: Uses refs to avoid re-renders during drag
- **Transform-based Movement**: GPU-accelerated CSS transforms

**Event Handling:**
- **Pointer Capture**: Ensures drag events work even when mouse leaves element
- **Event Delegation**: Canvas handles events efficiently
- **Throttled Updates**: Connection line refresh only when needed

### 16.9 Developer Experience

**Code Organization Benefits:**
- **Smaller Files**: Each file under 200 lines
- **Single Responsibility**: Each module has one clear purpose
- **Easy Testing**: Hooks and components can be tested independently
- **Type Safety**: Strong TypeScript typing throughout
- **Clear Imports**: Obvious what each file provides

**Maintainability:**
- **Logical Grouping**: Related code lives together
- **Easy Navigation**: Clear folder structure
- **Self-Documenting**: File names describe purpose
- **Reusable Hooks**: Canvas interactions reusable in other contexts

---

This overview, alongside `AGENTS.md`, should serve as the canonical reference for understanding and extending the Agent Builder codebase.
