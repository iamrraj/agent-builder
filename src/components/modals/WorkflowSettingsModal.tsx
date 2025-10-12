import { FormEvent, useState } from 'react';
import Button from '../Button';
import Icon from '../Icon';
import { Workflow } from '../../types/workflow';

interface WorkflowSettingsPayload {
  workflow: Workflow;
  onSave: (workflow: Workflow) => void;
}

interface Props {
  payload?: WorkflowSettingsPayload;
  onClose: () => void;
}

const WorkflowSettingsModal = ({ payload, onClose }: Props) => {
  if (!payload) {
    return null;
  }

  const { workflow, onSave } = payload;
  const [title, setTitle] = useState(workflow.title);
  const [status, setStatus] = useState<Workflow['status']>(workflow.status);
  const primaryDescription = workflow.nodes.find((entry) => entry.kind === 'agent')?.description ?? '';
  const [description, setDescription] = useState(primaryDescription);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      ...workflow,
      title,
      status,
      nodes: workflow.nodes.map((node) =>
        node.kind === 'agent' ? { ...node, description } : node
      ),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="w-full max-w-lg rounded-2xl border border-surface-border bg-surface p-6 shadow-xl">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Workflow settings</h2>
          <p className="mt-1 text-sm text-slate-400">
            Update the title, status, and description shown on your dashboard.
          </p>
        </div>
        <button className="text-slate-400 transition hover:text-slate-100" onClick={onClose} aria-label="Close">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </header>
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-medium text-slate-200">
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="Give your workflow a name"
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            placeholder="Explain what this workflow automates"
          />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as Workflow['status'])}
            className="mt-2 w-full rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="px-4">
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default WorkflowSettingsModal;
