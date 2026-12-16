import { describe, expect, test } from "vitest";
import { PHASES, SHEETS, TOTAL_AGENTS } from "../data/agents";
import { initialState, parseControl, reduce, statusOf, type SwarmState } from "./swarm";

const run = (s: SwarmState, n: number): SwarmState => Array.from({ length: n }).reduce<SwarmState>((acc) => reduce(acc, { type: "step" }), s);

describe("hojas", () => {
  test("cada hoja tiene 33 agentes con ids únicos, 1 raíz y 3 orquestadores", () => {
    for (const sheet of Object.values(SHEETS)) {
      expect(sheet.agents).toHaveLength(TOTAL_AGENTS);
      expect(new Set(sheet.agents.map((a) => a.id)).size).toBe(TOTAL_AGENTS);
      expect(sheet.agents.filter((a) => a.kind === "root").map((a) => a.id)).toEqual([sheet.root.toUpperCase()]);
      expect(sheet.agents.filter((a) => a.kind === "orq")).toHaveLength(3);
    }
  });

  test("los orquestadores llevan los nombres del documento", () => {
    expect(SHEETS.gerry.agents.slice(1, 4).map((a) => a.id)).toEqual(["GERRY-ORQ-FX", "GERRY-ORQ-LIQ", "GERRY-ORQ-DATA"]);
    expect(SHEETS.gabriel.agents.slice(1, 4).map((a) => a.id)).toEqual(["GABRIEL-ORQ-KYB", "GABRIEL-ORQ-PLD", "GABRIEL-ORQ-CRED"]);
  });

  test("hay 8 fases 01 a 08", () => {
    expect(PHASES.map((p) => p.id)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
  });
});

describe("motor", () => {
  test("paso avanza un agente y deja el estado original intacto", () => {
    const s0 = initialState("gerry");
    const s1 = reduce(s0, { type: "step" });
    expect(s0.step).toBe(0);
    expect(s1.step).toBe(1);
    expect(s1.log[0].agentId).toBe("GERRY");
    expect(statusOf(s1, 0)).toBe("active");
  });

  test("al llegar a 33/33 se detiene y genera propuestas en PROPUESTO", () => {
    const done = run(reduce(initialState("gabriel"), { type: "start" }), TOTAL_AGENTS);
    expect(done.step).toBe(TOTAL_AGENTS);
    expect(done.running).toBe(false);
    expect(done.proposals.length).toBeGreaterThan(0);
    expect(done.proposals.every((p) => p.status === "PROPUESTO")).toBe(true);
    expect(statusOf(done, 32)).toBe("done");
    expect(reduce(done, { type: "step" })).toBe(done);
  });

  test("tick no avanza en pausa", () => {
    const s = initialState("gerry");
    expect(reduce(s, { type: "tick" })).toBe(s);
    expect(reduce(reduce(s, { type: "start" }), { type: "tick" }).step).toBe(1);
  });

  test("solo una decisión humana cambia el estado de una propuesta, una sola vez", () => {
    const done = run(initialState("gerry"), TOTAL_AGENTS);
    const id = done.proposals[0].id;
    const approved = reduce(done, { type: "decide", proposalId: id, approve: true });
    expect(approved.proposals[0].status).toBe("APROBADO");
    const again = reduce(approved, { type: "decide", proposalId: id, approve: false });
    expect(again.proposals[0].status).toBe("APROBADO");
    expect(done.proposals[0].status).toBe("PROPUESTO");
  });

  test("reiniciar vuelve a 0, conserva velocidad e historial de propuestas", () => {
    const done = run(reduce(initialState("gerry"), { type: "speed", speed: 4 }), TOTAL_AGENTS);
    const r = reduce(done, { type: "reset" });
    expect(r.step).toBe(0);
    expect(r.log).toHaveLength(0);
    expect(r.speed).toBe(4);
    expect(r.proposals).toEqual(done.proposals);
  });

  test("seleccionar ignora ids desconocidos", () => {
    const s = initialState("gerry");
    expect(reduce(s, { type: "select", agentId: "NOPE" })).toBe(s);
    expect(reduce(s, { type: "select", agentId: "GERRY-ORQ-FX" }).selected).toBe("GERRY-ORQ-FX");
  });
});

describe("parseControl", () => {
  test("acepta solo comandos válidos", () => {
    expect(parseControl({ type: "start" })).toEqual({ type: "start" });
    expect(parseControl({ type: "speed", speed: 2 })).toEqual({ type: "speed", speed: 2 });
    expect(parseControl({ type: "speed", speed: 3 })).toBeNull();
    expect(parseControl({ type: "decide", proposalId: "x", approve: true })).toBeNull();
    expect(parseControl("start")).toBeNull();
    expect(parseControl(null)).toBeNull();
  });
});
