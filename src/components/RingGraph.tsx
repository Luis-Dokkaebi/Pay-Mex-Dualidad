/** Grafo SVG en anillo: raíz al centro, 3 orquestadores en anillo interno, 29 trabajadores en anillo externo. */
import type { Agent, Sheet } from "../data/agents";
import { statusOf, type AgentStatus, type SwarmState } from "../engine/swarm";

const SIZE = 640;
const C = SIZE / 2;
const R_ORQ = 125;
const R_WORKER = 250;
const R_LABEL = 284;
const ARC = 110; // grados que ocupa el sub-enjambre de cada orquestador

interface Point { readonly x: number; readonly y: number }

const polar = (r: number, deg: number): Point => {
  const rad = (deg * Math.PI) / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
};

function layout(agents: readonly Agent[]): Map<string, Point & { angle: number }> {
  const orqs = agents.filter((a) => a.kind === "orq");
  const pos = new Map<string, Point & { angle: number }>();
  agents.filter((a) => a.kind === "root").forEach((a) => pos.set(a.id, { x: C, y: C, angle: 0 }));
  orqs.forEach((o, i) => {
    const angle = -90 + i * 120;
    pos.set(o.id, { ...polar(R_ORQ, angle), angle });
    const workers = agents.filter((a) => a.orq === o.id);
    workers.forEach((w, j) => {
      const a = angle - ARC / 2 + (ARC * (j + 0.5)) / workers.length;
      pos.set(w.id, { ...polar(R_WORKER, a), angle: a });
    });
  });
  return pos;
}

interface RingGraphProps {
  readonly sheet: Sheet;
  readonly state: SwarmState;
  readonly onSelect: (id: string) => void;
}

const RADIUS = { root: 38, orq: 24, worker: 12 } as const;

export function RingGraph({ sheet, state, onSelect }: RingGraphProps) {
  const pos = layout(sheet.agents);
  const status = new Map<string, AgentStatus>(sheet.agents.map((a, i) => [a.id, statusOf(state, i)]));
  const rootId = sheet.agents[0].id;
  const parentOf = (a: Agent): string | null => (a.kind === "root" ? null : a.kind === "orq" ? rootId : a.orq);

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Grafo en anillo de 33 agentes de ${sheet.root}`} className="block h-full max-h-[640px] w-full">
      <defs>
        <radialGradient id={`glow-${sheet.id}`}>
          <stop offset="0%" stopColor={sheet.accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor={sheet.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r={R_WORKER + 30} fill={`url(#glow-${sheet.id})`} />
      {[R_ORQ, R_WORKER].map((r) => (
        <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="#1b1e2b" strokeDasharray="2 6" />
      ))}
      {sheet.agents.map((a) => {
        const parent = parentOf(a);
        if (!parent) return null;
        const p = pos.get(parent);
        const q = pos.get(a.id);
        if (!p || !q) return null;
        const st = status.get(a.id);
        const stroke = st === "active" ? sheet.accent : st === "done" ? `${sheet.accent}88` : "#242838";
        return (
          <line key={`e-${a.id}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={stroke} strokeWidth={st === "active" ? 2.4 : 1.2}
            className={st === "active" ? "edge-on" : undefined} />
        );
      })}
      {sheet.agents.map((a) => {
        const q = pos.get(a.id);
        if (!q) return null;
        const st = status.get(a.id) ?? "idle";
        const r = RADIUS[a.kind];
        const selected = state.selected === a.id;
        const fill = st === "active" ? `${sheet.accent}33` : st === "done" ? "#12141f" : "#0a0b12";
        const stroke = selected ? "#ffffff" : st === "idle" ? "#363b52" : sheet.accent;
        const label = polar(R_LABEL, q.angle);
        return (
          <g key={a.id} role="button" tabIndex={0} aria-label={`${a.id}: ${a.name}, ${st}`} className="cursor-pointer outline-none"
            onClick={() => onSelect(a.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(a.id); } }}>
            {st === "active" && <circle cx={q.x} cy={q.y} r={r + 8} fill="none" stroke={`${sheet.accent}55`} strokeWidth={6} />}
            <circle cx={q.x} cy={q.y} r={r} fill={fill} stroke={stroke} strokeWidth={a.kind === "worker" ? 1.5 : 2} />
            {a.kind === "root" && (
              <>
                <text x={C} y={C - 2} textAnchor="middle" className="fill-white text-[15px] font-bold">{sheet.root}</text>
                <text x={C} y={C + 14} textAnchor="middle" className="fill-mut font-mono text-[9px]">NIVEL 4</text>
              </>
            )}
            {a.kind === "orq" && (
              <text x={q.x} y={q.y + 4} textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">{a.id.split("-").pop()}</text>
            )}
            {a.kind === "worker" && (
              <text x={label.x} y={label.y + 3} textAnchor="middle" className={`font-mono text-[8.5px] ${st === "idle" ? "fill-[#5b5870]" : "fill-[#d9d6e8]"}`}>
                {a.id}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
