/**
 * Motor del enjambre: reductor puro e inmutable.
 * Cada hoja (Gerry o Gabriel) tiene su propio estado: nunca comparte balances ni permisos.
 * Solo los comandos de control (iniciar, pausar, paso, reiniciar, velocidad) se sincronizan entre hojas.
 */
import { SHEETS, TOTAL_AGENTS, type Agent, type SheetId, type Tag } from "../data/agents";

export type Speed = 1 | 2 | 4;
export type ProposalStatus = "PROPUESTO" | "APROBADO" | "RECHAZADO";

export interface LogEntry {
  readonly seq: number;
  readonly run: number;
  readonly agentId: string;
  readonly tag: Tag;
  readonly text: string;
}

export interface Proposal {
  readonly id: string;
  readonly run: number;
  readonly parameter: string;
  readonly current: string;
  readonly proposed: string;
  readonly reason: string;
  readonly status: ProposalStatus;
}

export interface SwarmState {
  readonly sheet: SheetId;
  readonly step: number;
  readonly running: boolean;
  readonly speed: Speed;
  readonly run: number;
  readonly log: readonly LogEntry[];
  readonly proposals: readonly Proposal[];
  readonly selected: string | null;
}

export type ControlCommand =
  | { readonly type: "start" }
  | { readonly type: "pause" }
  | { readonly type: "step" }
  | { readonly type: "reset" }
  | { readonly type: "speed"; readonly speed: Speed };

export type SwarmAction =
  | ControlCommand
  | { readonly type: "tick" }
  | { readonly type: "select"; readonly agentId: string }
  | { readonly type: "decide"; readonly proposalId: string; readonly approve: boolean };

export type AgentStatus = "idle" | "active" | "done";

export const BASE_TICK_MS = 900;
export const SPEEDS: readonly Speed[] = [1, 2, 4];

/** Reglas legales/regulatorias: ningún agente puede proponer cambiarlas. */
export const LOCKED_RULES: readonly string[] = [
  "Umbral de aviso LFPIORPI",
  "Cruce obligatorio OFAC / PEP / 69-B",
  "Datos mínimos Travel Rule",
];

export function initialState(sheet: SheetId): SwarmState {
  return { sheet, step: 0, running: false, speed: 1, run: 1, log: [], proposals: [], selected: null };
}

export function agentsOf(sheet: SheetId): readonly Agent[] {
  return SHEETS[sheet].agents;
}

export function statusOf(state: SwarmState, index: number): AgentStatus {
  if (index < state.step - 1 || (state.step === TOTAL_AGENTS && index < TOTAL_AGENTS)) return "done";
  if (index === state.step - 1) return "active";
  return "idle";
}

export function tickMs(speed: Speed): number {
  return Math.round(BASE_TICK_MS / speed);
}

/** Propuestas de aprendizaje tras completar una corrida. Quedan en PROPUESTO hasta decisión humana. */
export function proposalsFor(sheet: SheetId, run: number): Proposal[] {
  if (sheet === "gerry") {
    return [
      { id: `G${run}-1`, run, parameter: "Banda de tolerancia FX", current: "±0.80%", proposed: "±0.65%", reason: "Deslizamiento simulado 0.42% quedó holgado dentro de la banda vigente", status: "PROPUESTO" },
      { id: `G${run}-2`, run, parameter: "Ruta preferente", current: "SPEI → USD bancario", proposed: "SPEI → USDC → proveedor", reason: "Costo 0.61% vs 1.9% en el comparador simulado", status: "PROPUESTO" },
      { id: `G${run}-3`, run, parameter: "Tramos por orden", current: "1 tramo", proposed: "3 tramos de $10,000.00 USD", reason: "Menor impacto en libro con profundidad simulada de $410,000 USD", status: "PROPUESTO" },
    ];
  }
  return [
    { id: `B${run}-1`, run, parameter: "Alerta documental factura vs pedimento", current: "Diferencia > 2%", proposed: "Diferencia > 3.5%", reason: "Falsos positivos por redondeo de tipo de cambio en la corrida simulada", status: "PROPUESTO" },
    { id: `B${run}-2`, run, parameter: "Umbral de concentración por cliente", current: "25%", proposed: "22%", reason: "Cliente principal en 24%: alerta temprana antes del límite", status: "PROPUESTO" },
    { id: `B${run}-3`, run, parameter: "Aviso de vigencia documental", current: "A los 100 días", proposed: "A los 90 días", reason: "La CSF quedó a 8 días de vencer durante la operación", status: "PROPUESTO" },
  ];
}

function advance(state: SwarmState): SwarmState {
  if (state.step >= TOTAL_AGENTS) return { ...state, running: false };
  const agent = agentsOf(state.sheet)[state.step];
  const entry: LogEntry = { seq: state.log.length + 1, run: state.run, agentId: agent.id, tag: agent.tag, text: agent.output };
  const step = state.step + 1;
  const finished = step === TOTAL_AGENTS;
  return {
    ...state,
    step,
    running: finished ? false : state.running,
    log: [...state.log, entry],
    proposals: finished ? [...state.proposals, ...proposalsFor(state.sheet, state.run)] : state.proposals,
  };
}

export function reduce(state: SwarmState, action: SwarmAction): SwarmState {
  switch (action.type) {
    case "start":
      if (state.step >= TOTAL_AGENTS) return { ...state, step: 0, run: state.run + 1, running: true, selected: null };
      return { ...state, running: true };
    case "pause":
      return { ...state, running: false };
    case "step":
      return state.step >= TOTAL_AGENTS ? state : advance({ ...state, running: false });
    case "tick":
      return state.running ? advance(state) : state;
    case "reset":
      return { ...initialState(state.sheet), speed: state.speed, run: state.run + 1, proposals: state.proposals };
    case "speed":
      return SPEEDS.includes(action.speed) ? { ...state, speed: action.speed } : state;
    case "select":
      return agentsOf(state.sheet).some((a) => a.id === action.agentId) ? { ...state, selected: action.agentId } : state;
    case "decide":
      return {
        ...state,
        proposals: state.proposals.map((p) =>
          p.id === action.proposalId && p.status === "PROPUESTO" ? { ...p, status: action.approve ? "APROBADO" : "RECHAZADO" } : p,
        ),
      };
    default:
      return state;
  }
}

/** Valida un comando recibido por BroadcastChannel (dato externo, no confiable). */
export function parseControl(raw: unknown): ControlCommand | null {
  if (typeof raw !== "object" || raw === null) return null;
  const t = (raw as { type?: unknown }).type;
  if (t === "start" || t === "pause" || t === "step" || t === "reset") return { type: t };
  if (t === "speed") {
    const s = (raw as { speed?: unknown }).speed;
    return s === 1 || s === 2 || s === 4 ? { type: "speed", speed: s } : null;
  }
  return null;
}
