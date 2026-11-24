import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LAYOUT_TTL_MS } from '../domain/clock';
import { bundledPublished } from '../layout/bundled-published';
import { embeddedDefault } from '../layout/embedded-default';
import { loadLayout, type LayoutTrigger } from '../layout/load';
import { parseLayoutDocument } from '../layout/parse';
import type { LayoutDocument, StoredLayout } from '../layout/types';
import type { HomeModel } from '../ui/HomeScreen';
import type { Scene } from './scene';

const LAYOUT_KEY = 'vitrine.layout.v1';

async function readStored(): Promise<StoredLayout | null> {
  const raw = await AsyncStorage.getItem(LAYOUT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredLayout;
    if (!parsed?.document?.layoutVersion) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeStored(entry: StoredLayout): Promise<void> {
  await AsyncStorage.setItem(LAYOUT_KEY, JSON.stringify(entry));
}

async function isOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    if (state.isConnected === false || state.isInternetReachable === false) return false;
    return true;
  } catch {
    return true;
  }
}

async function fetchPublished(): Promise<{ ok: true; body: unknown } | { ok: false }> {
  const url = process.env.EXPO_PUBLIC_HOME_LAYOUT_URL;
  if (!url) return { ok: true, body: bundledPublished };
  try {
    const response = await fetch(url);
    if (!response.ok) return { ok: false };
    return { ok: true, body: (await response.json()) as unknown };
  } catch {
    return { ok: false };
  }
}

export function useHomeDocument(scene: Scene, focused: boolean): { model: HomeModel; resetToken: number } {
  const [model, setModel] = useState<HomeModel>({ status: 'loading' });
  const [resetToken, setResetToken] = useState(0);
  const current = useRef<LayoutDocument | null>(null);
  const runRef = useRef<(trigger: LayoutTrigger) => Promise<void>>(async () => undefined);

  const run = useCallback(
    async (trigger: LayoutTrigger) => {
      await Promise.resolve();
      if (scene === 'carregando') {
        setModel({ status: 'loading' });
        return;
      }
      if (scene === 'offline-erro') {
        setModel({ status: 'offline-error', onRetry: () => void runRef.current('open') });
        return;
      }
      if (trigger === 'refresh') {
        setModel((prev) => (prev.status === 'ready' ? { ...prev, refreshing: true, refreshNotice: false } : prev));
      }
      const outcome = await loadLayout(
        {
          isOnline: async () => (scene === 'offline-salvo' ? false : isOnline()),
          fetchDocument: fetchPublished,
          readCache: async () => {
            if (scene === 'offline-salvo') {
              const parsed = parseLayoutDocument(bundledPublished);
              if (!parsed.ok) return null;
              return {
                document: parsed.document,
                savedAtMs: 1,
                serverNowMs: Date.parse(parsed.document.clock),
                deviceNowMs: 1,
              };
            }
            return readStored();
          },
          now: () => Date.now(),
          mono: () => performance.now(),
          embedded: embeddedDefault,
        },
        trigger,
        current.current,
      );
      if (outcome.status === 'offline-error') {
        setModel({ status: 'offline-error', onRetry: () => void runRef.current('open') });
        return;
      }
      if (outcome.save) await writeStored(outcome.save);
      current.current = outcome.document;
      const anchor =
        scene === 'faixa-expirada'
          ? { ...outcome.anchor, serverNowMs: outcome.anchor.serverNowMs + 1000 * 60 * 60 * 24 * 40 }
          : outcome.anchor;
      if (outcome.resetScroll) setResetToken((value) => value + 1);
      setModel({
        status: 'ready',
        document: outcome.document,
        anchor,
        offline: outcome.offline,
        refreshing: false,
        refreshNotice: outcome.notice === 'refresh-failed',
        onRefresh: () => void runRef.current('refresh'),
      });
    },
    [scene],
  );

  useEffect(() => {
    runRef.current = run;
  }, [run]);

  useEffect(() => {
    // A leitura do layout é assíncrona; o estado muda quando a resposta chega.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void run('open');
  }, [run]);

  useEffect(() => {
    if (!focused || scene !== 'padrao') return undefined;
    const timer = setTimeout(() => void run('ttl'), LAYOUT_TTL_MS);
    return () => clearTimeout(timer);
  }, [focused, run, scene, model.status]);

  return { model, resetToken };
}
