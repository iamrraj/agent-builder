import { createPortal } from 'react-dom';
import { useModal } from '../state/ModalProvider';
import WorkflowSettingsModal from './modals/WorkflowSettingsModal';
import ShareCodeModal from './modals/ShareCodeModal';
import VectorStoreModal from './modals/VectorStoreModal';
import McpModal from './modals/McpModal';
import { Workflow, McpConnector } from '../types/workflow';

interface WorkflowSettingsPayload {
  workflow: Workflow;
  onSave: (workflow: Workflow) => void;
}

interface ShareCodePayload {
  workflowId: string;
  currentVersion: string;
  allowedDomains: string[];
  onAddDomain?: (domain: string) => void;
}

interface VectorStorePayload {
  selectedId?: string;
  onSelect?: (id: string) => void;
}

interface McpModalPayload {
  onAdd(connector: McpConnector): void;
}

const ModalHost = () => {
  const { state, closeModal } = useModal();

  if (!state) {
    return null;
  }

  const renderModal = () => {
    switch (state.key) {
      case 'workflowSettings':
        return <WorkflowSettingsModal payload={state.payload as WorkflowSettingsPayload | undefined} onClose={closeModal} />;
      case 'shareCode':
        return <ShareCodeModal payload={state.payload as ShareCodePayload | undefined} onClose={closeModal} />;
      case 'vectorStores':
        return <VectorStoreModal payload={state.payload as VectorStorePayload | undefined} onClose={closeModal} />;
      case 'mcpConnect':
        return <McpModal payload={state.payload as McpModalPayload | undefined} onClose={closeModal} />;
      default:
        return null;
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      {renderModal()}
    </div>,
    document.body
  );
};

export { ModalHost };
