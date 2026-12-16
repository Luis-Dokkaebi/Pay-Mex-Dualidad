/** Portada: componente venture-n4 arriba, luego las dos hojas y el catálogo de startups (HIPÓTESIS). */
import { SHEETS, type SheetId } from "../data/agents";
import { Brand, DemoBadge } from "../components/Brand";
import { TagChip } from "../components/SidePanels";

const ORQS: Readonly<Record<SheetId, ReadonlyArray<readonly [string, string]>>> = {
  gerry: [
    ["GERRY-ORQ-FX", "Calcula el deslizamiento cambiario y compara rutas SPEI / USD / stablecoin antes de liberar la orden."],
    ["GERRY-ORQ-LIQ", "Mide profundidad de mercado, riesgo de contraparte del exchange y límites por operación (±$30,000.00 USD en la simulación base)."],
    ["GERRY-ORQ-DATA", "Evalúa calidad, sesgos y huecos en series de precios, fletes y tiempos de liquidación."],
  ],
  gabriel: [
    ["GABRIEL-ORQ-KYB", "Arma el expediente de persona moral (acta, poderes, RFC, INE biométrica, CURP, CSF y estado de cuenta) y verifica vigencias (100 días)."],
    ["GABRIEL-ORQ-PLD", "Ejecuta cruces contra listas restrictivas (OFAC, PEP y 69-B) y consistencia de materialidad."],
    ["GABRIEL-ORQ-CRED", "Transforma los datos curados de Kiilonova en calificación de riesgo, concentración por cliente/proveedor y reservas esperadas."],
  ],
};

const PHASE_TEXT: Readonly<Record<SheetId, string>> = {
  gerry: "Fases 03 Tesorería · 04 Liquidez · 08 Cierre",
  gabriel: "Fases 01/02 Onboarding KYB · 05 Fiscal SAT · 06 Aduana",
};

const STARTUPS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["Kiilonova FX Shield", "Gerry", "Cobertura cambiaria MXN/USD/CNY y cálculo de costo puesto en destino antes de pagar una orden de importación.", "VC fintech y tesorerías de importadores México–Asia."],
  ["Pay Mex Rail Router", "Gerry", "Enrutamiento y conciliación de pagos transfronterizos (SPEI ↔ stablecoin ↔ proveedor) con trazabilidad por factura.", "YC y fondos con tesis de infraestructura de pagos B2B."],
  ["AltData Audit Engine", "Gerry", "Limpieza, detección de anomalías y linaje de datos alternativos (fletes, aduanas, inventarios y precios).", "Fondos de cobertura cuantitativos y sistemáticos."],
  ["Kiilonova KYB Sentry", "Gabriel", "Armado y revalidación continua de expedientes KYB, vigencias documentales y cruces OFAC / PEP / 69-B.", "YC, bancos digitales, IFPE y sofomes en México."],
  ["LedgerGov Pyme & Holding", "Gabriel", "Curación semántica y gobernanza de datos sobre hojas de cálculo y ERPs heterogéneos sin migrar todo el software.", "VC B2B y fondos de capital privado con portafolio multi-empresa."],
  ["CreditGraph Underwriting", "Gabriel + Gerry", "Riesgo de crédito sobre facturas y órdenes verificadas combinando cumplimiento (Gabriel) y flujo de caja/FX (Gerry).", "Fondos de deuda privada y banca empresarial (sujeto a licencia o socio regulado)."],
];

function openBoth() {
  window.open("/gerry", "_blank", "noopener");
  window.open("/gabriel", "_blank", "noopener");
}

function SheetCard({ id, n }: { readonly id: SheetId; readonly n: number }) {
  const s = SHEETS[id];
  return (
    <article className="relative overflow-hidden rounded-2xl border border-line bg-panel p-6" style={{ boxShadow: `inset 0 1px 0 ${s.accent}33` }}>
      <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl" style={{ background: `${s.accent}22` }} />
      <p className="font-mono text-[10px] tracking-[0.22em] text-mut">HOJA {n} · /{id} · AGENTE RAÍZ NIVEL 4</p>
      <h3 className="mt-1 text-4xl font-black tracking-tight" style={{ color: s.accent }}>{s.root}</h3>
      <p className="mt-1 text-[15px] font-semibold">{s.title}</p>
      <p className="mt-2 text-[13px] text-mut">{s.domain}</p>
      <p className="mt-1 font-mono text-[11px] text-mut">{PHASE_TEXT[id]}</p>
      <ul className="mt-4 grid gap-2.5">
        {ORQS[id].map(([orq, text]) => (
          <li key={orq} className="text-[13px] leading-relaxed"><b className="font-mono text-[12px]" style={{ color: s.accent }}>{orq}</b> — {text}</li>
        ))}
      </ul>
      <p className="mt-4 rounded-lg border border-simulacion/40 bg-simulacion/5 p-3 text-[12.5px]"><b>Freno humano:</b> {s.rule}</p>
      <a href={`/${id}`} className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5" style={{ background: s.accent }}>
        Abrir consola de {s.root} →
      </a>
    </article>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen bg-ink text-[#eceaf4]">
      <venture-n4 venture="21" style={{ display: "block", minHeight: "100svh", background: "#07080d" }} />

      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-14">
        <Brand size="lg" />
        <DemoBadge />
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20">
        <section aria-labelledby="hero" className="pt-10 pb-8">
          <p className="font-mono text-[11px] tracking-[0.3em] text-mut">PAY MEX × KIILONOVA</p>
          <h1 id="hero" className="mt-2 text-5xl font-black tracking-tight md:text-7xl">Pay Mex <span className="bg-gradient-to-r from-[#2dd4bf] to-[#a78bfa] bg-clip-text text-transparent">Dualidad</span></h1>
          <p className="mt-4 max-w-3xl text-lg text-[#cfcbe0]">
            Dos agentes autoevolutivos nivel 4, cada uno con su enjambre de 33 agentes, en dos hojas paralelas sincronizadas. Ejecutan su mitad de la misma operación sin mezclar balances ni permisos, y ninguno cambia un umbral sin aprobación humana explícita.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {(["HECHO", "HIPÓTESIS", "SIMULACIÓN", "RIESGO"] as const).map((t) => <TagChip key={t} tag={t} />)}
          </div>
          <button type="button" onClick={openBoth} className="mt-6 rounded-lg border border-white/80 px-5 py-2.5 text-sm font-bold hover:bg-white hover:text-ink">
            Abrir ambas hojas en paralelo ↗
          </button>
          <p className="mt-2 text-[12px] text-mut">Sincronización vía BroadcastChannel("paymex-kiilonova-swarm"): Iniciar, Paso o Reiniciar en una hoja mueve a la otra.</p>
        </section>

        <section aria-label="Las dos hojas" className="grid gap-5 md:grid-cols-2">
          <SheetCard id="gerry" n={1} />
          <SheetCard id="gabriel" n={2} />
        </section>

        <section aria-labelledby="startups" className="mt-16">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="startups" className="text-2xl font-bold">Startups que nacen de Gerry y Gabriel</h2>
            <TagChip tag="HIPÓTESIS" />
          </div>
          <p className="mt-2 max-w-3xl rounded-lg border border-riesgo/40 bg-riesgo/5 p-3 text-[13px]">
            <b>Advertencia honesta:</b> la base declarada por el fundador es de 52 usuarios en una empresa de un solo dueño ($40,000 USD de MRR / $480,000 USD de ARR anualizado), no verificada en esta demo. Ninguna de estas líneas es ingreso adicional hoy: son tesis verticales construidas sobre el mismo motor Kiilonova.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="bg-panel font-mono text-[10.5px] tracking-[0.14em] text-mut">
                <tr><th className="px-4 py-3">STARTUP DERIVADA</th><th className="px-4 py-3">AGENTE LÍDER</th><th className="px-4 py-3">PROBLEMA QUE RESUELVE</th><th className="px-4 py-3">COMPRADOR OBJETIVO</th></tr>
              </thead>
              <tbody>
                {STARTUPS.map(([name, lead, problem, buyer], i) => (
                  <tr key={name} className="border-t border-line align-top">
                    <td className="px-4 py-3 font-semibold"><span className="mr-2 font-mono text-mut">{i + 1}.</span>{name}</td>
                    <td className="px-4 py-3 font-mono text-[12px]">{lead}</td>
                    <td className="px-4 py-3 text-[#d9d6e8]">{problem}</td>
                    <td className="px-4 py-3 text-mut">{buyer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-mut">
        Pay Mex Dualidad · DEMO / SIMULACIÓN con datos sintéticos · sin clientes, fondos ni conexiones reales.
      </footer>
    </div>
  );
}
