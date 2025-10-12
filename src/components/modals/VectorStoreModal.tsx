import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../Button';
import Icon from '../Icon';
import { useWorkflowState } from '../../state/WorkflowProvider';
import { VectorStore } from '../../types/workflow';
import { createId } from '../../utils/ids';

interface VectorStorePayload {
  selectedId?: string;
  onSelect?: (id: string) => void;
}

interface Props {
  payload?: VectorStorePayload;
  onClose: () => void;
}

const tabs = [
  { id: 'stores', label: 'Vector stores' },
  { id: 'files', label: 'Files' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const VectorStoreModal = ({ payload, onClose }: Props) => {
  const {
    vectorStores,
    recentFiles,
    upsertVectorStore,
    deleteVectorStore,
    registerFile,
  } = useWorkflowState();
  const [activeTab, setActiveTab] = useState<TabId>('stores');
  const [selectedStoreId, setSelectedStoreId] = useState<string | undefined>(
    payload?.selectedId ?? vectorStores[0]?.id
  );
  const [newStore, setNewStore] = useState({ name: '', description: '' });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedStore = useMemo(
    () => vectorStores.find((store) => store.id === selectedStoreId),
    [vectorStores, selectedStoreId]
  );

  useEffect(() => {
    if (!selectedStoreId && vectorStores.length > 0) {
      setSelectedStoreId(vectorStores[0].id);
    }
  }, [selectedStoreId, vectorStores]);

  const handleStoreSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!newStore.name.trim()) {
      return;
    }

    const store: VectorStore = {
      id: createId(),
      name: newStore.name.trim(),
      description: newStore.description.trim() || undefined,
      createdAt: new Date().toISOString(),
      files: [],
    };
    upsertVectorStore(store);
    setSelectedStoreId(store.id);
    setNewStore({ name: '', description: '' });
  };

  const handleAddFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || !selectedStore) {
      return;
    }

    const files = Array.from(event.target.files).map((file) => ({
      id: createId(),
      filename: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    }));

    const updatedStore: VectorStore = {
      ...selectedStore,
      files: [...selectedStore.files, ...files],
    };

    upsertVectorStore(updatedStore);
    files.forEach(registerFile);
    event.target.value = '';
  };

  const handleSelect = (storeId: string) => {
    payload?.onSelect?.(storeId);
    onClose();
  };

  return (
    <div className="w-full max-w-4xl rounded-2xl border border-surface-border bg-surface p-6 shadow-xl">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Storage</h2>
          <p className="mt-1 text-sm text-slate-400">
            Manage vector stores and knowledge files for File search.
          </p>
        </div>
        <button className="text-slate-400 transition hover:text-slate-100" onClick={onClose} aria-label="Close">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </header>

      <nav className="mb-6 flex gap-2">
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

      <input ref={fileInputRef} type="file" className="hidden" multiple onChange={handleAddFiles} />

      {activeTab === 'stores' ? (
        <div className="grid gap-6 md:grid-cols-[2fr,3fr]">
          <form onSubmit={handleStoreSubmit} className="space-y-4 rounded-xl border border-surface-border bg-surface-muted p-4">
            <h3 className="text-sm font-semibold text-slate-200">Create a vector store</h3>
            <label className="block text-sm text-slate-300">
              Name
              <input
                value={newStore.name}
                onChange={(event) => setNewStore((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Customer knowledge base"
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Description
              <textarea
                value={newStore.description}
                onChange={(event) =>
                  setNewStore((prev) => ({ ...prev, description: event.target.value }))
                }
                rows={3}
                placeholder="Optional details for collaborators"
                className="mt-1 w-full rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </label>
            <Button type="submit" className="w-full justify-center">
              Create
            </Button>
          </form>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">Vector stores</h3>
              {selectedStore && (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="gap-2"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Icon name="plus" className="h-4 w-4" />
                    Add files
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-rose-400 hover:text-rose-300"
                    onClick={() => {
                      if (!selectedStore) {
                        return;
                      }

                      deleteVectorStore(selectedStore.id);
                      setSelectedStoreId(undefined);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {vectorStores.length === 0 ? (
                <p className="col-span-full rounded-xl border border-dashed border-surface-border bg-surface-muted/60 p-6 text-center text-sm text-slate-400">
                  No vector stores yet. Create one to attach files for retrieval.
                </p>
              ) : (
                vectorStores.map((store) => (
                  <button
                    key={store.id}
                    onClick={() => setSelectedStoreId(store.id)}
                    className={`rounded-xl border px-4 py-3 text-left transition ${
                      selectedStoreId === store.id
                        ? 'border-sky-500/80 bg-sky-500/10'
                        : 'border-surface-border bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-slate-200">
                      <span>{store.name}</span>
                      <span className="text-xs text-slate-400">
                        {store.files.length} file{store.files.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    {store.description && (
                      <p className="mt-1 text-xs text-slate-400">{store.description}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-500">
                      Created {new Date(store.createdAt).toLocaleString()}
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-3 w-full justify-center"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSelect(store.id);
                      }}
                    >
                      Use this store
                    </Button>
                  </button>
                ))
              )}
            </div>

            {selectedStore && (
              <div className="rounded-xl border border-surface-border bg-surface-muted/70 p-4">
                <h4 className="text-sm font-semibold text-slate-200">Files attached</h4>
                {selectedStore.files.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">This vector store is empty.</p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {selectedStore.files.map((file) => (
                      <li key={file.id} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                        <span>{file.filename}</span>
                        <span className="text-xs text-slate-500">
                          {(file.size / 1024).toFixed(1)} KB · {new Date(file.uploadedAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="rounded-xl border border-surface-border bg-surface-muted p-6">
          <header className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Recent files</h3>
              <p className="mt-1 text-xs text-slate-500">
                Uploading files automatically stores them on the selected vector store.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
              disabled={!selectedStore}
            >
              <Icon name="plus" className="h-4 w-4" />
              Upload files
            </Button>
          </header>
          {recentFiles.length === 0 ? (
            <p className="mt-6 rounded-lg border border-dashed border-surface-border bg-surface/60 p-6 text-center text-sm text-slate-400">
              No files uploaded yet. Add files from your device to build a knowledge base.
            </p>
          ) : (
            <ul className="mt-6 space-y-2 text-sm text-slate-300">
              {recentFiles.map((file) => (
                <li key={file.id} className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-4 py-2">
                  <div>
                    <p className="font-medium">{file.filename}</p>
                    <p className="text-xs text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB · {new Date(file.uploadedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">Stored in vector store</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};

export default VectorStoreModal;
