import { FormEvent, useMemo, useState } from 'react';
import Button from '../Button';
import Icon from '../Icon';
import { useWorkflowState } from '../../state/WorkflowProvider';
import { McpConnector } from '../../types/workflow';
import { createId } from '../../utils/ids';

interface McpModalPayload {
  onAdd(connector: McpConnector): void;
}

interface Props {
  payload?: McpModalPayload;
  onClose: () => void;
}

const catalogByOpenAI: Array<McpConnector> = [
  { id: 'gmail', name: 'Gmail', provider: 'openai', icon: 'GM' },
  { id: 'google-calendar', name: 'Google Calendar', provider: 'openai', icon: 'GC' },
  { id: 'google-drive', name: 'Google Drive', provider: 'openai', icon: 'GD' },
  { id: 'outlook-mail', name: 'Outlook Email', provider: 'openai', icon: 'OM' },
  { id: 'outlook-calendar', name: 'Outlook Calendar', provider: 'openai', icon: 'OC' },
  { id: 'sharepoint', name: 'SharePoint', provider: 'openai', icon: 'SP' },
  { id: 'teams', name: 'Microsoft Teams', provider: 'openai', icon: 'MT' },
  { id: 'dropbox', name: 'Dropbox', provider: 'openai', icon: 'DB' },
];

const catalogThirdParty: Array<McpConnector> = [
  { id: 'box', name: 'Box', provider: 'thirdParty', icon: 'BX' },
  { id: 'zapier', name: 'Zapier', provider: 'thirdParty', icon: 'ZP' },
  { id: 'shopify', name: 'Shopify', provider: 'thirdParty', icon: 'SH' },
  { id: 'intercom', name: 'Intercom', provider: 'thirdParty', icon: 'IC' },
  { id: 'stripe', name: 'Stripe', provider: 'thirdParty', icon: 'ST' },
  { id: 'plaid', name: 'Plaid', provider: 'thirdParty', icon: 'PL' },
  { id: 'square', name: 'Square', provider: 'thirdParty', icon: 'SQ' },
  { id: 'cloudflare', name: 'Cloudflare Browser', provider: 'thirdParty', icon: 'CF' },
  { id: 'hubspot', name: 'HubSpot', provider: 'thirdParty', icon: 'HB' },
  { id: 'pipedream', name: 'Pipedream', provider: 'thirdParty', icon: 'PD' },
  { id: 'paypal', name: 'PayPal', provider: 'thirdParty', icon: 'PY' },
  { id: 'deepwiki', name: 'DeepWiki (Devin)', provider: 'thirdParty', icon: 'DW' },
];

const tabs = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'custom', label: 'Custom server' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const McpModal = ({ payload, onClose }: Props) => {
  const { customConnectors, upsertConnector } = useWorkflowState();
  const [activeTab, setActiveTab] = useState<TabId>('catalog');
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'openai' | 'thirdParty'>('all');
  const [form, setForm] = useState({
    url: '',
    label: '',
    description: '',
    authType: 'apiKey',
    secret: '',
  });

  const allCatalog = useMemo(
    () => [...catalogByOpenAI, ...catalogThirdParty],
    []
  );

  const visibleCatalog = useMemo(() => {
    if (catalogFilter === 'all') {
      return allCatalog;
    }
    if (catalogFilter === 'openai') {
      return catalogByOpenAI;
    }
    return catalogThirdParty;
  }, [allCatalog, catalogFilter]);

  const handleSelect = (connector: McpConnector) => {
    payload?.onAdd(connector);
    onClose();
  };

  const handleCustomSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.url.trim() || !form.label.trim()) {
      return;
    }

    const connector: McpConnector = {
      id: createId(),
      name: form.label.trim(),
      provider: 'custom',
      icon: 'CS',
      description: form.description.trim() || undefined,
      url: form.url.trim(),
      authType: form.authType as McpConnector['authType'],
    };

    upsertConnector(connector);
    payload?.onAdd(connector);
    onClose();
  };

  return (
    <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-surface-border bg-surface shadow-xl">
      <header className="flex items-center justify-between border-b border-surface-border px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold">Add MCP server</h2>
          <p className="mt-1 text-sm text-slate-400">
            Connect built-in integrations or link your own MCP server.
          </p>
        </div>
        <button className="text-slate-400 transition hover:text-slate-100" onClick={onClose} aria-label="Close">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </header>

      <nav className="flex gap-2 border-b border-surface-border px-6 py-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeTab === tab.id ? 'bg-sky-500 text-white' : 'bg-surface-muted text-slate-300 hover:bg-surface-border'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {activeTab === 'catalog' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={catalogFilter === 'all' ? 'primary' : 'secondary'}
                onClick={() => setCatalogFilter('all')}
                className="text-sm"
              >
                All
              </Button>
              <Button
                type="button"
                variant={catalogFilter === 'openai' ? 'primary' : 'secondary'}
                onClick={() => setCatalogFilter('openai')}
                className="text-sm"
              >
                OpenAI
              </Button>
              <Button
                type="button"
                variant={catalogFilter === 'thirdParty' ? 'primary' : 'secondary'}
                onClick={() => setCatalogFilter('thirdParty')}
                className="text-sm"
              >
                Third Party
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {visibleCatalog.map((connector) => (
              <button
                key={connector.id}
                className="rounded-xl border border-surface-border bg-surface-muted/80 px-4 py-5 text-left transition hover:border-sky-500"
                onClick={() => handleSelect(connector)}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-border bg-surface text-sm font-semibold text-slate-200">
                  {connector.icon}
                </span>
                <div className="mt-3 text-sm font-semibold text-slate-200">{connector.name}</div>
                <p className="mt-1 text-xs text-slate-500">
                  {connector.provider === 'openai' ? 'Maintained by OpenAI' : 'Maintained by partner'}
                </p>
              </button>
            ))}

            {customConnectors.map((connector) => (
              <button
                key={connector.id}
                className="rounded-xl border border-sky-500/60 bg-sky-500/10 px-4 py-5 text-left"
                onClick={() => handleSelect(connector)}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-border bg-surface text-sm font-semibold text-slate-200">
                  {connector.icon}
                </span>
                <div className="mt-3 text-sm font-semibold text-slate-200">{connector.name}</div>
                <p className="mt-1 text-xs text-slate-500">Custom server</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleCustomSubmit} className="space-y-4 rounded-xl border border-surface-border bg-surface-muted p-6">
          <h3 className="text-sm font-semibold text-slate-200">Connect to MCP Server</h3>
          <label className="block text-sm text-slate-300">
            URL
            <input
              value={form.url}
              onChange={(event) => setForm((prev) => ({ ...prev, url: event.target.value }))}
              placeholder="https://mcp.example.com"
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Label
            <input
              value={form.label}
              onChange={(event) => setForm((prev) => ({ ...prev, label: event.target.value }))}
              placeholder="My MCP server"
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Description (optional)
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              rows={3}
              placeholder="Share context about what this server provides"
              className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-slate-300">
              Authentication
              <select
                value={form.authType}
                onChange={(event) => setForm((prev) => ({ ...prev, authType: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              >
                <option value="apiKey">Access token / API key</option>
                <option value="oauth">OAuth</option>
                <option value="none">None</option>
              </select>
            </label>
            <label className="text-sm text-slate-300">
              Secret
              <input
                value={form.secret}
                onChange={(event) => setForm((prev) => ({ ...prev, secret: event.target.value }))}
                placeholder="Add your access token"
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </label>
          </div>
          <footer className="flex items-center justify-between">
            <Button type="button" variant="ghost" onClick={() => setActiveTab('catalog')}>
              Back
            </Button>
            <Button type="submit" className="gap-2">
              <Icon name="play" className="h-4 w-4" />
              Connect
            </Button>
          </footer>
        </form>
      )}
      </div>
    </div>
  );
};

export default McpModal;
