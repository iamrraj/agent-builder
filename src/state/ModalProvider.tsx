import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

export type ModalKey = 'workflowSettings' | 'shareCode' | 'vectorStores' | 'mcpConnect';

export interface ModalState {
  key: ModalKey;
  payload?: unknown;
}

interface ModalContextValue {
  state?: ModalState;
  openModal: (key: ModalKey, payload?: unknown) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<ModalState>();

  const value = useMemo<ModalContextValue>(() => ({
    state,
    openModal: (key, payload) => setState({ key, payload }),
    closeModal: () => setState(undefined),
  }), [state]);

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within ModalProvider');
  }
  return context;
};
