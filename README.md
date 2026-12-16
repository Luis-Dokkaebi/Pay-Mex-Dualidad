# Pay Mex Dualidad

Dos agentes autoevolutivos nivel 4 con freno humano, en dos hojas paralelas sincronizadas. **DEMO / SIMULACIÓN** con datos sintéticos.

| Ruta | Hoja | Agente raíz | Sub-enjambre | Fases |
|---|---|---|---|---|
| `/gerry` | Hoja 1 | **Gerry** · estrategia cuantitativa, liquidez y rieles digitales | GERRY-ORQ-FX, GERRY-ORQ-LIQ, GERRY-ORQ-DATA | 03 Tesorería · 04 Liquidez · 08 Cierre |
| `/gabriel` | Hoja 2 | **Gabriel** · riesgo bancario, modelos regulatorios y gobernanza | GABRIEL-ORQ-KYB, GABRIEL-ORQ-PLD, GABRIEL-ORQ-CRED | 01/02 Onboarding KYB · 05 Fiscal SAT · 06 Aduana |
| `/` | Portada | componente `venture-n4` (venture 21), las dos hojas y el catálogo de startups (HIPÓTESIS) | | |

## Consola

- Barra superior: Iniciar/Pausar, Paso, Reiniciar, velocidad 1×/2×/4× y contador 1/33 a 33/33.
- Panel izquierdo: expediente de la operación base y la mitad de cada agente (balance y permisos propios).
- Centro: grafo SVG en anillo de 33 agentes (raíz + 3 orquestadores + 29 trabajadores).
- Barra inferior: fases 01 a 08 (07 Aprobación es humana).
- Bitácora derecha: pestañas Bitácora, Expediente L1, Agente y Aprendizaje. Cada salida se clasifica en HECHO, HIPÓTESIS, SIMULACIÓN o RIESGO.
- Aprendizaje: al llegar a 33/33 cada agente propone ajustes en estado PROPUESTO. Solo una persona los aprueba o rechaza, tras marcar una confirmación explícita. Las reglas legales (LFPIORPI, OFAC/PEP/69-B, Travel Rule) están bloqueadas.

## Sincronización

`BroadcastChannel("paymex-kiilonova-swarm")`: Iniciar, Pausar, Paso, Reiniciar y velocidad en una pestaña se ejecutan en la otra. Solo viajan comandos de control; balances, permisos y decisiones de aprendizaje nunca se comparten.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
```

`VITE_AGENT_SHEET=gerry` o `VITE_AGENT_SHEET=gabriel` en el build hace que `/` abra directamente esa hoja, para desplegar cada hoja como proyecto propio.

## Componente venture-n4

`public/n4/venture-n4.js` es una copia de la fuente canónica `Luis-Dokkaebi/Pay-Mex-deep-supplier` → `n4/venture-n4.js` con una entrada nueva, `id: "21"` (Pay Mex Dualidad), en `V`. Esa entrada todavía no está en la fuente canónica: hay que agregarla allá para que las copias vuelvan a ser idénticas byte a byte.

## Reglas de veracidad

Todo es simulación: no hay llamadas a SPEI, exchanges ni listas restrictivas reales, ni datos de clientes. Las startups derivadas son tesis (HIPÓTESIS), no ingresos.
