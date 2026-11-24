import { useRef } from 'react';

export type Scroller = {
  scrollTo: (options?: { x?: number; y?: number; animated?: boolean }) => void;
};

export function useScrollerRef() {
  return useRef<Scroller | null>(null);
}
