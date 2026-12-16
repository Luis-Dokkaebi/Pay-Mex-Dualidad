/**
 * Rutas: /gerry (Hoja 1), /gabriel (Hoja 2) y / (portada).
 * VITE_AGENT_SHEET=gerry|gabriel fija la hoja raíz en "/" para desplegar cada hoja como proyecto propio.
 */
import { isSheetId, type SheetId } from "./data/agents";
import { Console } from "./components/Console";
import { Landing } from "./pages/Landing";

export function resolveSheet(pathname: string, envSheet: string | undefined): SheetId | null {
  const segment = pathname.replace(/^\/+|\/+$/g, "").split("/")[0]?.toLowerCase();
  if (isSheetId(segment)) return segment;
  if (segment === "" && isSheetId(envSheet)) return envSheet;
  return null;
}

export function App() {
  const sheet = resolveSheet(window.location.pathname, import.meta.env.VITE_AGENT_SHEET);
  return sheet ? <Console key={sheet} sheetId={sheet} /> : <Landing />;
}
