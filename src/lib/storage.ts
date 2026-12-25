import type { DigitStyle, NormalizeOptions } from "@/lib/normalizer";

export type ThemeMode = "light" | "dark";
export type PersistedNormalizeOptions = Required<NormalizeOptions>;

export interface PersistedEditorState {
  theme: ThemeMode;
  text: string;
  options: PersistedNormalizeOptions;
}

export const STORAGE_KEY = "persian-editor-tokenizer:v1";
export const MAX_PERSISTED_TEXT_LENGTH = 100_000;

export const DEFAULT_PERSISTED_STATE: PersistedEditorState = {
  theme: "light",
  text: "",
  options: {
    characters: true,
    digits: "fa",
    zwnj: true,
    spacing: true,
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDigitOption(value: unknown): value is DigitStyle | false {
  return value === "fa" || value === "en" || value === false;
}

export function isTextExceedingStorageLimit(text: string): boolean {
  return text.length > MAX_PERSISTED_TEXT_LENGTH;
}

export function sanitizeStateForStorage(
  state: PersistedEditorState,
): PersistedEditorState {
  if (!isTextExceedingStorageLimit(state.text)) {
    return state;
  }

  return {
    theme: state.theme,
    text: "",
    options: state.options,
  };
}

export function parsePersistedState(raw: string | null): PersistedEditorState {
  if (!raw) {
    return DEFAULT_PERSISTED_STATE;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return DEFAULT_PERSISTED_STATE;
    }

    const theme: ThemeMode =
      parsed.theme === "dark" || parsed.theme === "light"
        ? parsed.theme
        : DEFAULT_PERSISTED_STATE.theme;

    const text =
      typeof parsed.text === "string"
        ? parsed.text
        : DEFAULT_PERSISTED_STATE.text;

    const rawOptions = isRecord(parsed.options) ? parsed.options : {};
    const options: PersistedNormalizeOptions = {
      characters:
        typeof rawOptions.characters === "boolean"
          ? rawOptions.characters
          : DEFAULT_PERSISTED_STATE.options.characters,
      digits: isValidDigitOption(rawOptions.digits)
        ? rawOptions.digits
        : DEFAULT_PERSISTED_STATE.options.digits,
      zwnj:
        typeof rawOptions.zwnj === "boolean"
          ? rawOptions.zwnj
          : DEFAULT_PERSISTED_STATE.options.zwnj,
      spacing:
        typeof rawOptions.spacing === "boolean"
          ? rawOptions.spacing
          : DEFAULT_PERSISTED_STATE.options.spacing,
    };

    return { theme, text, options };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

type Listener = () => void;

const listeners = new Set<Listener>();
let cachedState: PersistedEditorState | null = null;
let lastSerializedPayload: string | null = null;

function readFromBrowserStorage(): PersistedEditorState {
  if (typeof window === "undefined") {
    return DEFAULT_PERSISTED_STATE;
  }

  try {
    return parsePersistedState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

function writeToBrowserStorage(state: PersistedEditorState): void {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(sanitizeStateForStorage(state));
  if (serialized === lastSerializedPayload) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
    lastSerializedPayload = serialized;
  } catch {
    // در حالت Private مرورگر یا پر شدن حافظه بدون خطا ادامه می‌دهیم
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key === STORAGE_KEY || event.key === null) {
    lastSerializedPayload = null;
    cachedState = readFromBrowserStorage();
    listeners.forEach((notify) => notify());
  }
}

export function getPersistedStateSnapshot(): PersistedEditorState {
  if (cachedState === null) {
    cachedState = readFromBrowserStorage();
  }
  return cachedState;
}

export function getServerStateSnapshot(): PersistedEditorState {
  return DEFAULT_PERSISTED_STATE;
}

export function subscribePersistedState(listener: Listener): () => void {
  const isFirstListener = listeners.size === 0;
  listeners.add(listener);

  if (isFirstListener && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

export function updatePersistedState(
  updater: (prev: PersistedEditorState) => PersistedEditorState,
): void {
  const current = getPersistedStateSnapshot();
  const next = updater(current);
  cachedState = next;
  writeToBrowserStorage(next);
  listeners.forEach((notify) => notify());
}