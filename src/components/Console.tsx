/** Consola oscura de enjambre de 33 agentes para una hoja (Gerry o Gabriel). */
import { OTHER_SHEET, PHASES, SHEETS, TOTAL_AGENTS, type SheetId } from "../data/agents";
import { agentsOf, SPEEDS, statusOf, type SwarmState } from "../engine/swarm";
import { useSwarm } from "../sync/useSwarm";
import { Brand, DemoBadge } from "./Brand";
import { RingGraph } from "./RingGraph";
import { ExpedientePanel, LogTabs } from "./SidePanels";

const SHEET_NUMBER: Readonly<Record<SheetId, string>> = { gabriel: "Hoja 2", gerry: "Hoja 1" };

const btn = "rounded-md border border-line bg-ink/70 px-3 py-1.5 text-[12.5px] transition-colors hover:border-[#4a4f68] hover:text-white focus-visible:outline-2 focus-visible:outline-white";

export function Console({ sheetId }: { readonly sheetId: SheetId }) {
  const sheet = SHEETS[sheetId];
  const other = SHEETS[OTHER_SHEET[sheetId]];
  const { state, dispatch, control, peerOnline, channelSupported } = useSwarm(sheetId);
  const done = state.step >= TOTAL_AGENTS;

  return (
    <div className="flex min-h-screen flex-col gap-3 bg-[radial-gradient(70%_50%_at_50%_0%,#151a2c_0%,#07080d_60%)] p-3 text-[#eceaf4] lg:h-screen">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-panel/90 px-4 py-3">
        <a href="/" aria-label="Inicio Pay Mex Dualidad"><Brand /></a>
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.2em] text-mut">{SHEET_NUMBER[sheetId]} · /{sheetId} · PAY MEX DUALIDAD</p>
          <h1 className="text-lg leading-tight font-bold">
            <span style={{ color: sheet.accent }}>{sheet.root}</span> <span className="text-mut">·</span> {sheet.title}
          </h1>
        </div>
        <DemoBadge />
        <nav aria-label="Controles del enjambre" className="ml-auto flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={() => control(state.running ? { type: "pause" } : { type: "start" })}
            style={state.running ? undefined : { borderColor: sheet.accent, color: sheet.accent }}>
            {state.running ? "Pausar" : done ? "Iniciar de nuevo" : state.step > 0 ? "Reanudar" : "Iniciar"}
          </button>
          <button type="button" className={btn} onClick={() => control({ type: "step" })} disabled={done}>Paso</button>
          <button type="button" className={btn} onClick={() => control({ type: "reset" })}>Reiniciar</button>
          <div role="group" aria-label="Velocidad" className="flex overflow-hidden rounded-md border border-line">
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={state.speed === s} onClick={() => control({ type: "speed", speed: s })}
                className={`px-2.5 py-1.5 font-mono text-[12px] ${state.speed === s ? "bg-white text-ink" : "text-mut hover:text-white"}`}>{s}×</button>
            ))}
          </div>
          <span className="min-w-[72px] rounded-md border border-line px-2.5 py-1.5 text-center font-mono text-[13px] font-bold" aria-live="polite">
            {Math.max(1, state.step)}/{TOTAL_AGENTS}
          </span>
        </nav>
      </header>

      <SyncBar sheetId={sheetId} otherRoot={other.root} peerOnline={peerOnline} channelSupported={channelSupported} />

      <main className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[290px_minmax(0,1fr)_360px]">
        <ExpedientePanel sheet={sheet} state={state} />
        <section aria-label="Grafo del enjambre" className="flex min-h-[420px] flex-col rounded-xl border border-line bg-[#05060a]">
          <p className="border-b border-line px-4 py-2 text-[12.5px] text-[#d9d6e8]">
            <b style={{ color: sheet.accent }}>{state.step === 0 ? "En espera" : `${agentsOf(sheetId)[Math.min(state.step, TOTAL_AGENTS) - 1].id}`}</b>
            {state.step > 0 && <span className="text-mut"> · {agentsOf(sheetId)[Math.min(state.step, TOTAL_AGENTS) - 1].output}</span>}
          </p>
          <div className="flex min-h-0 flex-1 items-center justify-center p-2">
            <RingGraph sheet={sheet} state={state} onSelect={(agentId) => dispatch({ type: "select", agentId })} />
          </div>
          <p className="px-4 pb-2 font-mono text-[10px] tracking-[0.14em] text-mut">{sheet.domain}</p>
        </section>
        <LogTabs sheet={sheet} state={state} dispatch={dispatch} />
      </main>

      <PhaseBar sheetId={sheetId} state={state} />
    </div>
  );
}

interface SyncBarProps {
  readonly sheetId: SheetId;
  readonly otherRoot: string;
  readonly peerOnline: boolean;
  readonly channelSupported: boolean;
}

function SyncBar({ sheetId, otherRoot, peerOnline, channelSupported }: SyncBarProps) {
  const otherPath = `/${OTHER_SHEET[sheetId]}`;
  const status = !channelSupported ? "Este navegador no soporta BroadcastChannel: la hoja corre sola."
    : peerOnline ? `${otherRoot} conectado: Iniciar, Paso, Reiniciar y velocidad se ejecutan en ambas hojas.`
      : `${otherRoot} no está abierto. Ábrelo en otra pestaña para correr la misma operación en paralelo.`;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-panel/60 px-4 py-2 text-[12px]">
      <span className={`h-2 w-2 rounded-full ${peerOnline ? "bg-hecho" : "bg-[#4a4f68]"}`} aria-hidden="true" />
      <span className="text-[#d9d6e8]">{status}</span>
      <span className="text-mut">Balances y permisos nunca se comparten.</span>
      <a href={otherPath} target="_blank" rel="noopener noreferrer" className="ml-auto rounded-md border border-line px-2.5 py-1 hover:text-white">
        Abrir {otherRoot} ({otherPath}) ↗
      </a>
    </div>
  );
}

function PhaseBar({ sheetId, state }: { readonly sheetId: SheetId; readonly state: SwarmState }) {
  const sheet = SHEETS[sheetId];
  const agents = agentsOf(sheetId);
  const activePhase = state.step > 0 && state.step <= TOTAL_AGENTS ? agents[state.step - 1].phase : null;
  return (
    <footer aria-label="Fases 01 a 08" className="grid grid-cols-4 gap-2 md:grid-cols-8">
      {PHASES.map((p) => {
        const mine = agents.map((a, i) => ({ a, i })).filter(({ a }) => a.phase === p.id);
        const doneCount = mine.filter(({ i }) => statusOf(state, i) === "done").length;
        const owned = p.owner === sheetId;
        const active = activePhase === p.id;
        const owner = p.owner === "humano" ? "Humano" : SHEETS[p.owner].root;
        return (
          <div key={p.id} className={`rounded-lg border px-3 py-2 ${owned || p.owner === "humano" ? "bg-panel" : "bg-panel/40 opacity-60"}`}
            style={{ borderColor: active ? sheet.accent : "#232736" }}>
            <div className="flex items-baseline justify-between gap-1">
              <b className="font-mono text-[15px]" style={active ? { color: sheet.accent } : undefined}>{p.id}</b>
              <span className="font-mono text-[9.5px] text-mut">{owner}</span>
            </div>
            <p className="truncate text-[12px]">{p.name}</p>
            <div className="mt-1.5 h-1 overflow-hidden rounded bg-line">
              <div className="h-full transition-[width] duration-300" style={{ width: mine.length ? `${(100 * doneCount) / mine.length}%` : "0%", background: sheet.accent }} />
            </div>
            <p className="mt-1 font-mono text-[9.5px] text-mut">{mine.length ? `${doneCount}/${mine.length} agentes` : "otra hoja"}</p>
          </div>
        );
      })}
    </footer>
  );
}
