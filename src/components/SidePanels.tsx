/** Panel izquierdo (expediente de la operación) y bitácora derecha con pestañas. */
import { useState } from "react";
import { TOTAL_AGENTS, type Sheet, type Tag } from "../data/agents";
import { agentsOf, LOCKED_RULES, statusOf, type Proposal, type SwarmAction, type SwarmState } from "../engine/swarm";

export const TAGS: readonly Tag[] = ["HECHO", "HIPÓTESIS", "SIMULACIÓN", "RIESGO"];

export const TAG_CLASS: Readonly<Record<Tag, string>> = {
  HECHO: "border-hecho/60 text-hecho",
  HIPÓTESIS: "border-hipotesis/60 text-hipotesis",
  SIMULACIÓN: "border-simulacion/60 text-simulacion",
  RIESGO: "border-riesgo/60 text-riesgo",
};

export function TagChip({ tag }: { readonly tag: Tag }) {
  return <span className={`inline-block shrink-0 rounded border px-1.5 py-px font-mono text-[9.5px] font-bold tracking-wider ${TAG_CLASS[tag]}`}>{tag}</span>;
}

/* ------------------------------ Expediente (izquierda) ------------------------------ */

const OPERATION: ReadonlyArray<readonly [string, string]> = [
  ["Operación", "OP-DUAL-0412"],
  ["Importador", "Comercializadora Norte Demo, S.A. de C.V."],
  ["Proveedor", "Shenzhen Textile Demo Co. (China)"],
  ["Mercancía", "Calcetas de algodón · 24,000 pares"],
  ["Monto", "$30,000.00 USD"],
  ["Ruta", "MXN (SPEI) → stablecoin → proveedor"],
  ["Incoterm", "FOB Shenzhen"],
];

const SCOPE: Readonly<Record<Sheet["id"], ReadonlyArray<readonly [string, string]>>> = {
  gerry: [["Balance", "Aislado: tesorería Gerry (simulado)"], ["Permisos", "Cálculo y borrador; sin liberar fondos"], ["Fases", "03 Tesorería · 04 Liquidez · 08 Cierre"]],
  gabriel: [["Balance", "Ninguno: Gabriel no toca fondos"], ["Permisos", "Lectura de expediente; borrador de dictamen"], ["Fases", "01/02 Onboarding KYB · 05 Fiscal SAT · 06 Aduana"]],
};

export function ExpedientePanel({ sheet, state }: { readonly sheet: Sheet; readonly state: SwarmState }) {
  const counts = TAGS.map((t) => [t, state.log.filter((l) => l.tag === t && l.run === state.run).length] as const);
  return (
    <aside className="flex flex-col gap-4 overflow-y-auto rounded-xl border border-line bg-panel p-4 text-[12.5px]">
      <section>
        <h2 className="mb-2 font-mono text-[10px] tracking-[0.2em] text-mut">EXPEDIENTE · OPERACIÓN BASE</h2>
        <dl className="grid gap-1.5">
          {OPERATION.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[84px_1fr] gap-2"><dt className="text-mut">{k}</dt><dd className="text-[#e6e3f2]">{v}</dd></div>
          ))}
        </dl>
      </section>
      <section className="rounded-lg border p-3" style={{ borderColor: `${sheet.accent}55` }}>
        <h2 className="mb-2 font-mono text-[10px] tracking-[0.2em]" style={{ color: sheet.accent }}>MITAD DE {sheet.root.toUpperCase()}</h2>
        <dl className="grid gap-1.5">
          {SCOPE[sheet.id].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[68px_1fr] gap-2"><dt className="text-mut">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </section>
      <section>
        <h2 className="mb-2 font-mono text-[10px] tracking-[0.2em] text-mut">CORRIDA {state.run} · CLASIFICACIÓN</h2>
        <ul className="grid grid-cols-2 gap-2">
          {counts.map(([t, n]) => (
            <li key={t} className="rounded-lg border border-line bg-ink/60 p-2"><TagChip tag={t} /><b className="mt-1 block text-xl">{n}</b></li>
          ))}
        </ul>
      </section>
      <p className="mt-auto text-[11px] leading-relaxed text-mut">Datos sintéticos. Ninguna llamada a SPEI, exchanges ni listas reales. Nada aquí es un ingreso, un cliente ni una operación ejecutada.</p>
    </aside>
  );
}

/* ------------------------------ Bitácora (derecha) ------------------------------ */

type TabId = "bitacora" | "expediente" | "agente" | "aprendizaje";
const TABS: ReadonlyArray<readonly [TabId, string]> = [["bitacora", "Bitácora"], ["expediente", "Expediente L1"], ["agente", "Agente"], ["aprendizaje", "Aprendizaje"]];

interface LogTabsProps {
  readonly sheet: Sheet;
  readonly state: SwarmState;
  readonly dispatch: (a: SwarmAction) => void;
}

export function LogTabs({ sheet, state, dispatch }: LogTabsProps) {
  const [tab, setTab] = useState<TabId>("bitacora");
  const pending = state.proposals.filter((p) => p.status === "PROPUESTO").length;
  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div role="tablist" aria-label="Paneles de la hoja" className="flex border-b border-line">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`flex-1 border-b-2 px-2 py-2.5 text-[12px] transition-colors ${tab === id ? "text-white" : "border-transparent text-mut hover:text-white"}`}
            style={tab === id ? { borderColor: sheet.accent } : undefined}>
            {label}{id === "aprendizaje" && pending > 0 && <span className="ml-1 rounded-full bg-simulacion px-1.5 text-[10px] font-bold text-ink">{pending}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-3 text-[12.5px]">
        {tab === "bitacora" && <Bitacora state={state} />}
        {tab === "expediente" && <ExpedienteL1 state={state} />}
        {tab === "agente" && <AgentDetail sheet={sheet} state={state} />}
        {tab === "aprendizaje" && <Aprendizaje sheet={sheet} state={state} dispatch={dispatch} />}
      </div>
    </aside>
  );
}

function Bitacora({ state }: { readonly state: SwarmState }) {
  if (state.log.length === 0) return <p className="text-mut">Sin eventos. Pulsa Iniciar o Paso.</p>;
  return (
    <ol className="grid gap-2" aria-live="polite">
      {[...state.log].reverse().map((l) => (
        <li key={`${l.run}-${l.seq}`} className="grid grid-cols-[auto_1fr] gap-x-2 border-b border-line/60 pb-2">
          <span className="font-mono text-[10px] text-mut">{String(l.seq).padStart(2, "0")}</span>
          <div><div className="mb-0.5 flex items-center gap-2"><b className="font-mono text-[11px]">{l.agentId}</b><TagChip tag={l.tag} /></div><p className="text-[#d9d6e8]">{l.text}</p></div>
        </li>
      ))}
    </ol>
  );
}

function ExpedienteL1({ state }: { readonly state: SwarmState }) {
  return (
    <div className="grid gap-3">
      {TAGS.map((t) => {
        const rows = state.log.filter((l) => l.tag === t);
        return (
          <section key={t}>
            <h3 className="mb-1.5 flex items-center gap-2"><TagChip tag={t} /><span className="text-[11px] text-mut">{rows.length}</span></h3>
            {rows.length === 0 ? <p className="text-[11.5px] text-mut">—</p> : (
              <ul className="grid gap-1">{rows.map((l) => <li key={`${l.run}-${l.seq}`} className="text-[12px]"><span className="font-mono text-[10.5px] text-mut">{l.agentId} · </span>{l.text}</li>)}</ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function AgentDetail({ sheet, state }: { readonly sheet: Sheet; readonly state: SwarmState }) {
  const agents = agentsOf(sheet.id);
  const fallback = Math.max(0, Math.min(state.step, TOTAL_AGENTS) - 1);
  const index = state.selected ? agents.findIndex((a) => a.id === state.selected) : fallback;
  const a = agents[index] ?? agents[0];
  const rows: ReadonlyArray<readonly [string, string]> = [
    ["Nombre", a.name], ["Tipo", a.kind === "root" ? "Raíz nivel 4" : a.kind === "orq" ? "Orquestador" : "Trabajador"],
    ["Depende de", a.orq ?? (a.kind === "orq" ? sheet.agents[0].id : "—")], ["Fase", a.phase], ["Permiso", a.permission],
    ["Estado", statusOf(state, index)], ["Salida", a.output],
  ];
  return (
    <div>
      <div className="mb-3 flex items-center gap-2"><b className="font-mono text-base" style={{ color: sheet.accent }}>{a.id}</b><TagChip tag={a.tag} /></div>
      <dl className="grid gap-2">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[86px_1fr] gap-2"><dt className="text-mut">{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="mt-4 text-[11px] text-mut">Haz clic en cualquier nodo del grafo para inspeccionarlo.</p>
    </div>
  );
}

function Aprendizaje({ sheet, state, dispatch }: LogTabsProps) {
  return (
    <div className="grid gap-3">
      <p className="rounded-lg border border-simulacion/40 bg-simulacion/5 p-2.5 text-[12px] leading-relaxed">{sheet.rule}</p>
      <section>
        <h3 className="mb-1 font-mono text-[10px] tracking-[0.18em] text-mut">REGLAS BLOQUEADAS (LEGALES / REGULATORIAS)</h3>
        <ul className="grid gap-1">{LOCKED_RULES.map((r) => <li key={r} className="text-[12px]"><span aria-hidden="true">🔒 </span>{r} — ningún agente puede proponer cambiarla</li>)}</ul>
      </section>
      {state.proposals.length === 0 && <p className="text-mut">Las propuestas aparecen al completar 33/33.</p>}
      {[...state.proposals].reverse().map((p) => <ProposalCard key={p.id} proposal={p} dispatch={dispatch} />)}
    </div>
  );
}

const STATUS_CLASS: Readonly<Record<Proposal["status"], string>> = {
  PROPUESTO: "text-simulacion border-simulacion/60",
  APROBADO: "text-hecho border-hecho/60",
  RECHAZADO: "text-riesgo border-riesgo/60",
};

function ProposalCard({ proposal: p, dispatch }: { readonly proposal: Proposal; readonly dispatch: (a: SwarmAction) => void }) {
  const [confirmed, setConfirmed] = useState(false);
  const checkId = `confirm-${p.id}`;
  return (
    <article className="rounded-lg border border-line bg-ink/60 p-3">
      <header className="mb-1 flex items-center justify-between gap-2">
        <b className="text-[12.5px]">{p.parameter}</b>
        <span className={`rounded border px-1.5 font-mono text-[9.5px] font-bold ${STATUS_CLASS[p.status]}`}>{p.status}</span>
      </header>
      <p className="font-mono text-[12px]"><span className="text-mut">{p.current}</span> → <span className="text-white">{p.proposed}</span></p>
      <p className="mt-1 text-[11.5px] text-mut">HIPÓTESIS · {p.reason} · corrida {p.run}</p>
      {p.status === "PROPUESTO" && (
        <div className="mt-2 grid gap-2">
          <label htmlFor={checkId} className="flex items-start gap-2 text-[11.5px]">
            <input id={checkId} type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5" />
            Soy una persona y revisé el impacto de este cambio de umbral.
          </label>
          <div className="flex gap-2">
            <button type="button" disabled={!confirmed} onClick={() => dispatch({ type: "decide", proposalId: p.id, approve: true })}
              className="rounded-md border border-hecho/60 px-3 py-1 text-[12px] text-hecho enabled:hover:bg-hecho/10 disabled:opacity-35">Aprobar</button>
            <button type="button" disabled={!confirmed} onClick={() => dispatch({ type: "decide", proposalId: p.id, approve: false })}
              className="rounded-md border border-riesgo/60 px-3 py-1 text-[12px] text-riesgo enabled:hover:bg-riesgo/10 disabled:opacity-35">Rechazar</button>
          </div>
        </div>
      )}
    </article>
  );
}
