import { useState } from 'react';
import Button from '../Button';
import Icon from '../Icon';

interface ShareCodePayload {
  workflowId: string;
  currentVersion: string;
  allowedDomains: string[];
  onAddDomain?: (domain: string) => void;
}

interface Props {
  payload?: ShareCodePayload;
  onClose: () => void;
}

const tabs = [
  { id: 'chatkit', label: 'ChatKit' },
  { id: 'sdk', label: 'Agents SDK' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const ShareCodeModal = ({ payload, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<TabId>('chatkit');
  const [domainInput, setDomainInput] = useState('');

  if (!payload) {
    return null;
  }

  const { workflowId, currentVersion, allowedDomains, onAddDomain } = payload;

  const handleAddDomain = () => {
    if (!domainInput.trim()) {
      return;
    }

    onAddDomain?.(domainInput.trim());
    setDomainInput('');
  };

  return (
    <div className="w-full max-w-xl rounded-2xl border border-surface-border bg-surface p-6 shadow-xl">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Get code</h2>
          <p className="mt-1 text-sm text-slate-400">
            Embed this workflow in your product or integrate directly with the Agents SDK.
          </p>
        </div>
        <button className="text-slate-400 transition hover:text-slate-100" onClick={onClose} aria-label="Close">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </header>

      <nav className="mb-4 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1 text-sm font-medium transition ${
              activeTab === tab.id ? 'bg-sky-500 text-white' : 'bg-surface-muted text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'chatkit' ? (
        <div className="space-y-4 text-sm text-slate-300">
          <p>
            Follow the ChatKit quickstart and paste the workflow ID below to embed.
          </p>

          <div>
            <label className="text-xs uppercase tracking-wide text-slate-500">Allowed domains</label>
            <div className="mt-2 flex gap-2">
              <input
                value={domainInput}
                onChange={(event) => setDomainInput(event.target.value)}
                placeholder="https://yourapp.com"
                className="flex-1 rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
              <Button type="button" onClick={handleAddDomain} variant="secondary">
                Add domain
              </Button>
            </div>
            {!!allowedDomains.length && (
              <ul className="mt-2 space-y-1 text-xs text-slate-400">
                {allowedDomains.map((domain) => (
                  <li key={domain}>{domain}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label className="text-xs uppercase tracking-wide text-slate-500">Workflow ID</label>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-xs">
              <span className="truncate font-mono text-slate-200">{workflowId}</span>
              <Icon name="clipboard" className="h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wide text-slate-500">Current version</label>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-xs">
              <span className="font-mono text-slate-200">{currentVersion}</span>
              <Icon name="clipboard" className="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm text-slate-300">
          <p>
            Use the Agents SDK to orchestrate calls to this workflow programmatically.
          </p>
          <pre className="rounded-lg border border-surface-border bg-surface-muted p-4 text-xs text-slate-200">
{`import { client } from '@openai/agents';

const workflow = await client.workflows.get('${workflowId}');
const run = await client.runs.create({
  workflowId: workflow.id,
  input: {/* ... */},
});`}
          </pre>
        </div>
      )}

      <footer className="mt-6 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </footer>
    </div>
  );
};

export default ShareCodeModal;
