/**
 * Definición de las dos hojas (Gerry y Gabriel).
 * Cada hoja tiene exactamente 33 agentes: 1 raíz nivel 4 + 3 orquestadores + 29 trabajadores.
 * Todo es DEMO / SIMULACIÓN con datos sintéticos.
 */

export type SheetId = "gerry" | "gabriel";
export type Tag = "HECHO" | "HIPÓTESIS" | "SIMULACIÓN" | "RIESGO";
export type AgentKind = "root" | "orq" | "worker";
export type PhaseId = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08";

export interface Agent {
  readonly id: string;
  readonly name: string;
  readonly kind: AgentKind;
  readonly orq: string | null;
  readonly phase: PhaseId;
  readonly tag: Tag;
  readonly output: string;
  readonly permission: string;
}

export interface Phase {
  readonly id: PhaseId;
  readonly name: string;
  readonly owner: SheetId | "humano";
}

export const PHASES: readonly Phase[] = [
  { id: "01", name: "Onboarding", owner: "gabriel" },
  { id: "02", name: "KYB", owner: "gabriel" },
  { id: "03", name: "Tesorería", owner: "gerry" },
  { id: "04", name: "Liquidez", owner: "gerry" },
  { id: "05", name: "Fiscal SAT", owner: "gabriel" },
  { id: "06", name: "Aduana", owner: "gabriel" },
  { id: "07", name: "Aprobación", owner: "humano" },
  { id: "08", name: "Cierre", owner: "gerry" },
];

export const TOTAL_AGENTS = 33;

export interface Sheet {
  readonly id: SheetId;
  readonly root: string;
  readonly title: string;
  readonly domain: string;
  readonly accent: string;
  readonly rule: string;
  readonly agents: readonly Agent[];
}

type WorkerRow = readonly [name: string, phase: PhaseId, tag: Tag, output: string, permission: string];

interface OrqSpec {
  readonly id: string;
  readonly name: string;
  readonly phase: PhaseId;
  readonly output: string;
  readonly workers: readonly WorkerRow[];
}

/** Arma la lista ordenada de ejecución: raíz, 3 orquestadores y trabajadores intercalados (round-robin). */
function buildSheet(rootName: string, rootOutput: string, rootPhase: PhaseId, orqs: readonly OrqSpec[]): Agent[] {
  const root: Agent = {
    id: rootName.toUpperCase(), name: `${rootName} · Nivel 4`, kind: "root", orq: null, phase: rootPhase,
    tag: "SIMULACIÓN", output: rootOutput, permission: "Orquestación; sin ejecución real",
  };
  const orqAgents: Agent[] = orqs.map((o) => ({
    id: o.id, name: o.name, kind: "orq", orq: null, phase: o.phase, tag: "SIMULACIÓN", output: o.output, permission: "Despacho de sub-enjambre",
  }));
  const byOrq: Agent[][] = orqs.map((o) =>
    o.workers.map(([name, phase, tag, output, permission], i) => ({
      id: `${o.id.split("-").pop()}-${String(i + 1).padStart(2, "0")}`,
      name, kind: "worker", orq: o.id, phase, tag, output, permission,
    })),
  );
  const longest = Math.max(...byOrq.map((w) => w.length));
  const interleaved = Array.from({ length: longest }, (_, i) => byOrq.map((w) => w[i]).filter((a): a is Agent => Boolean(a))).flat();
  return [root, ...orqAgents, ...interleaved];
}

const GERRY_AGENTS = buildSheet("Gerry", "Recibe la operación OP-DUAL-0412 y despliega FX, LIQ y DATA en paralelo", "03", [
  {
    id: "GERRY-ORQ-FX", name: "Orquestador FX", phase: "03", output: "Compara rutas SPEI / USD / stablecoin antes de liberar la orden",
    workers: [
      ["Cotización spot MXN/USD", "03", "SIMULACIÓN", "Spot 17.42 MXN/USD (serie sintética)", "Lectura"],
      ["Spread SPEI → USD bancario", "03", "SIMULACIÓN", "Spread bancario 1.9% (supuesto)", "Cálculo"],
      ["Ruta stablecoin (USDC)", "03", "SIMULACIÓN", "Costo de ruta 0.61% incluyendo red (simulado)", "Cálculo"],
      ["Ruta BTC comparativa", "03", "HIPÓTESIS", "BTC solo como referencia: volatilidad intradía 2.3% la descarta", "Cálculo"],
      ["Deslizamiento estimado", "03", "SIMULACIÓN", "Deslizamiento 0.42% para $30,000.00 USD", "Cálculo"],
      ["Cobertura forward MXN/USD", "03", "HIPÓTESIS", "Forward a 30 días cubriría 80% de la exposición", "Cálculo"],
      ["Exposición CNY", "03", "RIESGO", "Factura del proveedor indexada a CNY: riesgo cruzado USD/CNY", "Lectura"],
      ["Costo puesto en destino", "03", "SIMULACIÓN", "Costo puesto: $529,870 MXN (simulado)", "Cálculo"],
      ["Banda de tolerancia FX", "03", "HECHO", "Banda vigente ±0.80% registrada en política demo", "Lectura"],
      ["Comparador de rutas", "03", "SIMULACIÓN", "Ruta elegida: SPEI → USDC → proveedor (simulado)", "Escritura en borrador"],
    ],
  },
  {
    id: "GERRY-ORQ-LIQ", name: "Orquestador Liquidez", phase: "04", output: "Mide profundidad, contraparte y límites por operación",
    workers: [
      ["Profundidad de libro", "04", "SIMULACIÓN", "Profundidad a 10 bps: $410,000 USD (simulado)", "Lectura"],
      ["Riesgo de contraparte", "04", "RIESGO", "Exchange sin auditoría de reservas reciente (supuesto)", "Lectura"],
      ["Límite por operación", "04", "HECHO", "Límite base ±$30,000.00 USD aplicado", "Lectura"],
      ["Fraccionamiento de orden", "04", "SIMULACIÓN", "3 tramos de $10,000.00 USD", "Cálculo"],
      ["Ventana de liquidación", "04", "HIPÓTESIS", "Ventana óptima 09:00–11:00 CST por liquidez", "Cálculo"],
      ["Saldo de tesorería", "04", "SIMULACIÓN", "Saldo MXN suficiente en balance aislado de Gerry", "Lectura"],
      ["Prueba de estrés", "04", "RIESGO", "Choque de -5% MXN eleva costo a $556,360 MXN", "Cálculo"],
      ["Reserva de liquidez", "04", "SIMULACIÓN", "Reserva 10% retenida hasta cierre", "Cálculo"],
      ["Conciliación on-chain", "08", "SIMULACIÓN", "Hash de transferencia sintético conciliado", "Lectura"],
      ["Orden en PROPUESTO", "07", "HECHO", "Orden queda en PROPUESTO: requiere aprobación humana", "Escritura en borrador"],
    ],
  },
  {
    id: "GERRY-ORQ-DATA", name: "Orquestador Datos", phase: "08", output: "Evalúa calidad, sesgos y huecos en series de mercado",
    workers: [
      ["Calidad de serie de precios", "03", "HECHO", "1,440 puntos; 0 duplicados en la serie demo", "Lectura"],
      ["Huecos en series", "04", "RIESGO", "2 huecos en la serie de fletes (semana 14 y 15)", "Lectura"],
      ["Sesgo de fuente", "03", "HIPÓTESIS", "Fuente única de precio: posible sesgo de selección", "Cálculo"],
      ["Fletes Asia → México", "04", "SIMULACIÓN", "Flete contenedor 40' $3,150 USD (supuesto)", "Lectura"],
      ["Tiempos de liquidación", "04", "SIMULACIÓN", "SPEI 2 min · red 4 min · proveedor T+0 (simulado)", "Lectura"],
      ["Linaje de datos", "08", "HECHO", "Linaje registrado para 9 de 9 insumos", "Escritura en borrador"],
      ["Detector de anomalías", "08", "HIPÓTESIS", "Sin anomalías > 3σ en la ventana", "Cálculo"],
      ["Cierre y conciliación", "08", "SIMULACIÓN", "Diferencia de conciliación: $0.00 USD", "Cálculo"],
      ["Reporte de cierre", "08", "SIMULACIÓN", "Reporte de cierre Gerry firmado (simulado)", "Escritura en borrador"],
    ],
  },
]);

const GABRIEL_AGENTS = buildSheet("Gabriel", "Recibe la operación OP-DUAL-0412 y despliega KYB, PLD y CRED en paralelo", "01", [
  {
    id: "GABRIEL-ORQ-KYB", name: "Orquestador KYB", phase: "02", output: "Arma el expediente de persona moral y verifica vigencias",
    workers: [
      ["Acta constitutiva", "01", "HECHO", "Acta presente en expediente demo", "Lectura"],
      ["Poderes del representante", "01", "HECHO", "Poder general para actos de dominio presente", "Lectura"],
      ["RFC", "02", "HECHO", "RFC con formato válido (sintético)", "Lectura"],
      ["INE biométrica", "02", "SIMULACIÓN", "Coincidencia biométrica 0.97 (simulado)", "Lectura"],
      ["CURP", "02", "HECHO", "CURP consistente con INE", "Lectura"],
      ["Constancia de situación fiscal", "02", "RIESGO", "CSF con 92 días: sale de la ventana de 100 días en 8 días", "Lectura"],
      ["Estado de cuenta", "02", "HECHO", "Estado de cuenta con 41 días de antigüedad", "Lectura"],
      ["Vigencias (100 días)", "02", "SIMULACIÓN", "7 de 8 documentos dentro de 100 días", "Cálculo"],
      ["Comprobante de domicilio", "02", "RIESGO", "Falta comprobante de domicilio vigente", "Lectura"],
      ["Expediente persona moral", "02", "SIMULACIÓN", "Expediente L1: 7 de 8 · pendiente domicilio", "Escritura en borrador"],
    ],
  },
  {
    id: "GABRIEL-ORQ-PLD", name: "Orquestador PLD", phase: "05", output: "Cruza listas restrictivas y valida materialidad",
    workers: [
      ["Lista OFAC", "02", "SIMULACIÓN", "Sin coincidencias en lista sintética OFAC", "Lectura"],
      ["Personas PEP", "02", "SIMULACIÓN", "Sin coincidencias PEP (simulado)", "Lectura"],
      ["Lista 69-B SAT", "05", "SIMULACIÓN", "RFC del proveedor no aparece en 69-B demo", "Lectura"],
      ["Travel Rule", "07", "HIPÓTESIS", "Datos de originador/beneficiario completos para la ruta stablecoin", "Lectura"],
      ["LFPIORPI · umbral de aviso", "05", "HECHO", "Regla legal: umbral fijo, no editable por el agente", "Lectura"],
      ["Materialidad de la operación", "05", "RIESGO", "Orden de compra sin contrato marco firmado", "Lectura"],
      ["Beneficiario controlador", "02", "HECHO", "Beneficiario controlador declarado (51%)", "Lectura"],
      ["Consistencia CFDI", "05", "SIMULACIÓN", "CFDI de importación consistente con factura comercial", "Lectura"],
      ["Pedimento aduanal", "06", "SIMULACIÓN", "Pedimento A1 con fracción 6115.95 (simulado)", "Lectura"],
      ["Alerta documental", "06", "RIESGO", "1 alerta: diferencia de 3% entre factura y pedimento", "Escritura en borrador"],
    ],
  },
  {
    id: "GABRIEL-ORQ-CRED", name: "Orquestador Crédito", phase: "06", output: "Transforma datos curados de Kiilonova en calificación de riesgo",
    workers: [
      ["Datos curados Kiilonova", "05", "SIMULACIÓN", "12 meses de facturación curada (sintético)", "Lectura"],
      ["Probabilidad de incumplimiento", "06", "HIPÓTESIS", "PD 12 meses: 3.8% (modelo demo)", "Cálculo"],
      ["Concentración por cliente", "06", "RIESGO", "Cliente principal = 24% de ventas", "Cálculo"],
      ["Concentración por proveedor", "06", "HIPÓTESIS", "Proveedor de Shenzhen = 41% de compras", "Cálculo"],
      ["Reservas esperadas", "06", "SIMULACIÓN", "Pérdida esperada $1,140 USD (PD × LGD × EAD)", "Cálculo"],
      ["Valuación", "06", "HIPÓTESIS", "Inventario valuado a costo puesto, sin deterioro", "Cálculo"],
      ["Calificación de riesgo", "06", "SIMULACIÓN", "Calificación interna: B+ (riesgo medio)", "Cálculo"],
      ["Gobernanza de datos", "06", "HECHO", "Linaje y responsables registrados por campo", "Lectura"],
      ["Dictamen Gabriel", "07", "SIMULACIÓN", "Dictamen: aprobable con 1 pendiente documental", "Escritura en borrador"],
    ],
  },
]);

export const SHEETS: Readonly<Record<SheetId, Sheet>> = {
  gerry: {
    id: "gerry", root: "Gerry", title: "Estrategia cuantitativa, liquidez y rieles digitales",
    domain: "MXN (SPEI) → stablecoin → proveedor en Asia · cobertura MXN/USD/CNY · microestructura de liquidez · auditoría de datos",
    accent: "#2dd4bf",
    rule: "Recalcula bandas FX y rutas tras cada operación, pero todo ajuste queda en PROPUESTO hasta aprobación humana explícita.",
    agents: GERRY_AGENTS,
  },
  gabriel: {
    id: "gabriel", root: "Gabriel", title: "Riesgo bancario, modelos regulatorios y gobernanza",
    domain: "Crédito, PD, valuación · KYB · LFPIORPI, OFAC, PEP, 69-B, Travel Rule · gobierno de datos",
    accent: "#a78bfa",
    rule: "Propone umbrales de alerta documental o de concentración ante falsos positivos; nunca altera por sí solo una regla legal o regulatoria.",
    agents: GABRIEL_AGENTS,
  },
};

export const OTHER_SHEET: Readonly<Record<SheetId, SheetId>> = { gerry: "gabriel", gabriel: "gerry" };

export function isSheetId(x: unknown): x is SheetId {
  return x === "gerry" || x === "gabriel";
}
