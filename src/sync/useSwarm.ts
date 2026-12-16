/**
 * Estado de una hoja + sincronización entre hojas con BroadcastChannel("paymex-kiilonova-swarm").
 * Solo viajan comandos de control; cada hoja calcula su propia mitad (sin balances ni permisos compartidos).
 * Las decisiones de aprendizaje (aprobar/rechazar) nunca se sincronizan: son locales y humanas.
 */
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { isSheetId, type SheetId } from "../data/agents";
import { initialState, parseControl, reduce, tickMs, type ControlCommand, type SwarmAction, type SwarmState } from "../engine/swarm";

export const CHANNEL_NAME = "paymex-kiilonova-swarm";
const PEER_TIMEOUT_MS = 6000;
const PING_MS = 2000;

export interface SwarmApi {
  readonly state: SwarmState;
  readonly dispatch: (a: SwarmAction) => void;
  readonly control: (c: ControlCommand) => void;
  readonly peerOnline: boolean;
  readonly channelSupported: boolean;
}

function newOrigin(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2);
}

export function useSwarm(sheet: SheetId): SwarmApi {
  const [state, dispatch] = useReducer(reduce, sheet, initialState);
  const channel = useRef<BroadcastChannel | null>(null);
  const origin = useRef(newOrigin());
  const [peerSeen, setPeerSeen] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const channelSupported = typeof window !== "undefined" && "BroadcastChannel" in window;

  useEffect(() => {
    if (!channelSupported) return;
    const ch = new BroadcastChannel(CHANNEL_NAME);
    channel.current = ch;
    ch.onmessage = (ev: MessageEvent<unknown>) => {
      const msg = ev.data as { kind?: unknown; from?: unknown; origin?: unknown; cmd?: unknown } | null;
      if (!msg || msg.origin === origin.current || !isSheetId(msg.from)) return;
      if (msg.from !== sheet) setPeerSeen(Date.now());
      if (msg.kind !== "control") return;
      const cmd = parseControl(msg.cmd);
      if (cmd) dispatch(cmd);
    };
    const ping = () => ch.postMessage({ kind: "ping", from: sheet, origin: origin.current });
    ping();
    const id = window.setInterval(() => { ping(); setNow(Date.now()); }, PING_MS);
    return () => { window.clearInterval(id); ch.close(); channel.current = null; };
  }, [sheet, channelSupported]);

  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => dispatch({ type: "tick" }), tickMs(state.speed));
    return () => window.clearInterval(id);
  }, [state.running, state.speed]);

  const control = useCallback((cmd: ControlCommand) => {
    dispatch(cmd);
    channel.current?.postMessage({ kind: "control", from: sheet, origin: origin.current, cmd });
  }, [sheet]);

  return { state, dispatch, control, peerOnline: now - peerSeen < PEER_TIMEOUT_MS, channelSupported };
}
