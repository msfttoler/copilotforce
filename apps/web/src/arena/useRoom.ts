import { useEffect, useRef, useState } from 'react';
import PartySocket from 'partysocket';
import type { ClientState, ClientMessage } from '@copilotforce/engine';

/** Realtime server host. Override per-environment via `VITE_PARTYKIT_HOST`. */
export const PARTY_HOST: string =
  (import.meta.env.VITE_PARTYKIT_HOST as string | undefined) ?? '127.0.0.1:1999';

export interface UseRoom {
  view: ClientState | null;
  youId: string;
  connected: boolean;
  send: (msg: ClientMessage) => void;
}

/**
 * Connect to a realtime room. When `joinName` is provided the socket announces
 * the player on open; hosts connect without joining as a player.
 */
export function useRoom(code: string | null, joinName?: string): UseRoom {
  const [view, setView] = useState<ClientState | null>(null);
  const [youId, setYouId] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<PartySocket | null>(null);
  const joinRef = useRef(joinName);
  useEffect(() => {
    joinRef.current = joinName;
  }, [joinName]);

  useEffect(() => {
    if (!code) return;
    const socket = new PartySocket({ host: PARTY_HOST, room: code });
    socketRef.current = socket;

    const onOpen = () => {
      setConnected(true);
      if (joinRef.current) {
        socket.send(JSON.stringify({ t: 'join', name: joinRef.current } satisfies ClientMessage));
      }
    };
    const onMessage = (e: MessageEvent) => {
      try {
        const m = JSON.parse(e.data as string);
        if (m && m.t === 'state') {
          setView(m.state as ClientState);
          setYouId(m.youId as string);
        }
      } catch {
        /* ignore malformed frames */
      }
    };
    const onClose = () => setConnected(false);

    socket.addEventListener('open', onOpen);
    socket.addEventListener('message', onMessage);
    socket.addEventListener('close', onClose);
    return () => {
      socket.removeEventListener('open', onOpen);
      socket.removeEventListener('message', onMessage);
      socket.removeEventListener('close', onClose);
      socket.close();
    };
  }, [code]);

  const send = (msg: ClientMessage) => socketRef.current?.send(JSON.stringify(msg));
  return { view, youId, connected, send };
}
