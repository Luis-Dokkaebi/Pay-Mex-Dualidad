/** Logos oficiales PAYMEX BTC (símbolo y logotipo) entregados por el usuario. */

interface BrandProps {
  readonly size?: "sm" | "lg";
}

export function Brand({ size = "sm" }: BrandProps) {
  const big = size === "lg";
  return (
    <span className="flex items-center gap-3">
      <img src="/brand/paymex-btc-simbolo.webp" alt="" aria-hidden="true" className={`logo-dark ${big ? "h-16 w-16" : "h-9 w-9"}`} />
      <img src="/brand/paymex-btc-logotipo.webp" alt="PAYMEX BTC" className={`logo-dark ${big ? "h-14" : "h-7"} w-auto`} />
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="rounded-full border border-simulacion px-3 py-1 font-mono text-[11px] font-bold tracking-widest text-simulacion">
      DEMO / SIMULACIÓN
    </span>
  );
}
