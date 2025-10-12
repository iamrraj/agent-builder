import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import BuilderPage from './pages/BuilderPage';
import { WorkflowProvider } from './state/WorkflowProvider';
import { ModalProvider } from './state/ModalProvider';
import { ModalHost } from './components/ModalHost';

const App = () => {
  return (
    <WorkflowProvider>
      <ModalProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/workflows" replace />} />
          <Route path="/workflows" element={<DashboardPage />} />
          <Route path="/workflows/:workflowId" element={<BuilderPage />} />
          <Route path="/agent-builder/edit" element={<BuilderPage />} />
        </Routes>
        <ModalHost />
      </ModalProvider>
    </WorkflowProvider>
  );
};

export default App;
