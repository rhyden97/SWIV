export interface DemoControls {
  forceError: boolean;
  forceEmpty: boolean;
  latencyMs: number;
}

const STORAGE_KEY = "swgvi-demo-controls";
const DEFAULTS: DemoControls = { forceError: false, forceEmpty: false, latencyMs: 240 };

let controls: DemoControls = { ...DEFAULTS };
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function getDemoControls(): DemoControls {
  return controls;
}

export function setDemoControls(patch: Partial<DemoControls>): void {
  controls = { ...controls, ...patch };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(controls));
  } catch {
    // almacenamiento no disponible: los controles quedan solo en memoria
  }
  emit();
}

export function resetDemoControls(): void {
  controls = { ...DEFAULTS };
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
  emit();
}

export function hydrateDemoControls(): void {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "forceError" in parsed &&
      "forceEmpty" in parsed
    ) {
      controls = { ...DEFAULTS, ...(parsed as DemoControls) };
      emit();
    }
  } catch {
    // datos corruptos: se ignoran
  }
}

export function subscribeDemoControls(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
