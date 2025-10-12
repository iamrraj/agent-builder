import { EffectCallback, useEffect, useRef } from 'react';

export const useEffectOnce = (effect: EffectCallback) => {
  const executedRef = useRef(false);

  useEffect(() => {
    if (executedRef.current) {
      return;
    }

    const cleanup = effect();
    executedRef.current = true;
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
