import { Link } from 'react-router-dom';
import Button from './Button';
import Icon from './Icon';
import { useWorkflowState } from '../state/WorkflowProvider';

const TopBar = () => {
  const { theme, setTheme } = useWorkflowState();

  return (
    <header className="flex items-center justify-between border-b border-surface-border bg-surface/80 px-6 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <Link to="/workflows" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Icon name="workflow" className="h-6 w-6 text-sky-400" />
          Agent Builder
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="gap-2 text-slate-300"
          aria-label="Toggle theme"
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} className="h-5 w-5" />
        </Button>
        <Link to="/workflows" className="rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-surface">
          Dashboard
        </Link>
      </div>
    </header>
  );
};

export default TopBar;
