import { useEffect, useRef, useState } from 'react';
import { ImpressionGate } from '../domain/impression';

export function useImpression(key: string, visible: boolean, emit: () => void): void {
  const [gate] = useState(() => new ImpressionGate());
  const emitRef = useRef(emit);
  useEffect(() => {
    emitRef.current = emit;
  }, [emit]);
  useEffect(() => {
    gate.update(key, visible, () => emitRef.current());
    return () => gate.clearPending(key);
  }, [gate, key, visible]);
}
