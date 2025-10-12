import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import Button from '../components/Button';
import Icon from '../components/Icon';
import Badge from '../components/Badge';
import { useWorkflowState } from '../state/WorkflowProvider';
import { createDefaultWorkflow } from '../utils/workflow';

const templates = [
  {
    id: 'template-support',
    title: 'Support triage',
    description: 'Route incoming tickets using sentiment and topic detection.',
  },
  {
    id: 'template-insights',
    title: 'Customer insights',
    description: 'Summarise calls and push highlights to your CRM automatically.',
  },
  {
    id: 'template-safety',
    title: 'Safety review',
    description: 'Add guardrails for approvals and compliance sign-off.',
  },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { listSummaries, upsertWorkflow } = useWorkflowState();
  const workflows = useMemo(() => listSummaries(), [listSummaries]);
  const [activeTab, setActiveTab] = useState<'drafts' | 'templates'>('drafts');

  const handleCreate = (templateTitle?: string) => {
    const workflow = createDefaultWorkflow(templateTitle ?? 'New workflow');
    upsertWorkflow(workflow);
    navigate(`/agent-builder/edit?version=${workflow.status}&workflow=${workflow.id}`);
  };

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <main className="flex-1 overflow-y-auto px-8 pb-12">
        <section className="mx-auto max-w-5xl pt-12">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400">Build a chat agent workflow with custom logic and tools</p>
              <h1 className="mt-1 text-3xl font-semibold">Create a workflow</h1>
            </div>
            <Button className="gap-2" onClick={() => handleCreate()}>
              <Icon name="plus" />
              New workflow
            </Button>
          </header>

          <nav className="mt-10 flex gap-3">
            <button
              className={`rounded-full px-4 py-1 text-sm font-medium transition ${
                activeTab === 'drafts' ? 'bg-sky-500 text-white' : 'bg-surface-muted text-slate-300'
              }`}
              onClick={() => setActiveTab('drafts')}
            >
              Drafts
            </button>
            <button
              className={`rounded-full px-4 py-1 text-sm font-medium transition ${
                activeTab === 'templates' ? 'bg-sky-500 text-white' : 'bg-surface-muted text-slate-300'
              }`}
              onClick={() => setActiveTab('templates')}
            >
              Templates
            </button>
          </nav>

          {activeTab === 'drafts' ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {workflows.length === 0 ? (
                <Card className="col-span-full text-center text-sm text-slate-400">
                  No drafts yet. Create a workflow to get started.
                </Card>
              ) : (
                workflows.map((workflow) => (
                  <Card
                    key={workflow.id}
                    onClick={() =>
                      navigate(`/agent-builder/edit?version=${workflow.status}&workflow=${workflow.id}`)
                    }
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="rounded-full bg-amber-500/10 p-2 text-amber-300">
                        <Icon name="grid" className="h-5 w-5" />
                      </div>
                      <Badge tone={workflow.status === 'draft' ? 'warning' : 'success'}>
                        {workflow.status}
                      </Badge>
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold">{workflow.title}</h2>
                      <p className="mt-2 text-sm text-slate-400">
                        Updated {new Date(workflow.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => (
                <Card key={template.id} className="space-y-4" onClick={() => handleCreate(template.title)}>
                  <div className="rounded-full bg-sky-500/10 p-2 text-sky-300">
                    <Icon name="workflow" className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{template.title}</h2>
                    <p className="mt-2 text-sm text-slate-400">{template.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
