import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  FROSTED_ICON_SVG,
  CLASSROOM_ICON_SVG,
  DRIVE_ICON_SVG,
  DOCS_ICON_SVG,
  CANVAS_ICON_SVG,
  SCHOOLOGY_ICON_SVG,
  CLEVER_ICON_SVG,
} from "./favicons";
import { DEFAULT_WISP, SEARCH_ENGINES } from "./proxy";

export type Cloak = {
  id: string;
  label: string;
  title: string;
  icon: string;
};

export const CLOAKS: Cloak[] = [
  { id: "none", label: "None (Frosted)", title: "Frosted", icon: FROSTED_ICON_SVG },
  {
    id: "classroom",
    label: "Google Classroom",
    title: "Home",
    icon: CLASSROOM_ICON_SVG,
  },
  {
    id: "drive",
    label: "Google Drive",
    title: "My Drive - Google Drive",
    icon: DRIVE_ICON_SVG,
  },
  {
    id: "docs",
    label: "Google Docs",
    title: "Untitled document - Google Docs",
    icon: DOCS_ICON_SVG,
  },
  {
    id: "canvas",
    label: "Canvas",
    title: "Dashboard",
    icon: CANVAS_ICON_SVG,
  },
  {
    id: "schoology",
    label: "Schoology",
    title: "Home | Schoology",
    icon: SCHOOLOGY_ICON_SVG,
  },
  {
    id: "clever",
    label: "Clever",
    title: "Clever | Portal",
    icon: CLEVER_ICON_SVG,
  },
  { id: "custom", label: "Custom", title: "", icon: "" },
];

export type Settings = {
  cloakId: string;
  customTitle: string;
  customIcon: string;
  closeProtection: boolean;
  panicKey: string;
  panicUrl: string;
  wisp: string;
  engine: string;
};

const DEFAULTS: Settings = {
  cloakId: "none",
  customTitle: "",
  customIcon: "",
  closeProtection: false,
  panicKey: "`",
  panicUrl: "https://classroom.google.com",
  wisp: DEFAULT_WISP,
  engine: SEARCH_ENGINES[0].url,
};

const STORAGE_KEY = "frosted.settings";

type Ctx = {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  ready: boolean;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) });
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update, ready }), [settings, update, ready]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

export function resolveCloak(settings: Settings): { title: string; icon: string } {
  if (settings.cloakId === "custom") {
    return {
      title: settings.customTitle.trim() || "Frosted",
      icon: settings.customIcon.trim() || FROSTED_ICON_SVG,
    };
  }
  const cloak = CLOAKS.find((c) => c.id === settings.cloakId);
  if (cloak && cloak.id !== "none") {
    return { title: cloak.title, icon: cloak.icon };
  }
  return { title: "Frosted", icon: FROSTED_ICON_SVG };
}

/** Updates the document favicon immediately across all browsers */
export function setDynamicFavicon(iconUrl: string) {
  if (typeof document === "undefined") return;
  const head = document.head || document.getElementsByTagName("head")[0];
  if (!head) return;

  // Clean out any existing icon link elements to force browser tab redraw
  const existing = document.querySelectorAll<HTMLLinkElement>(
    "link[rel*='icon'], link[rel='apple-touch-icon']",
  );
  existing.forEach((el) => el.remove());

  const link = document.createElement("link");
  link.rel = "icon";
  link.href = iconUrl;
  if (iconUrl.startsWith("data:image/svg") || iconUrl.endsWith(".svg")) {
    link.type = "image/svg+xml";
  }
  link.dataset.frostedDynamic = "true";
  head.appendChild(link);

  const shortcut = document.createElement("link");
  shortcut.rel = "shortcut icon";
  shortcut.href = iconUrl;
  if (iconUrl.startsWith("data:image/svg") || iconUrl.endsWith(".svg")) {
    shortcut.type = "image/svg+xml";
  }
  shortcut.dataset.frostedDynamic = "true";
  head.appendChild(shortcut);
}

/** Applies tab title + favicon, close protection and the panic key. */
export function useBrowserChrome() {
  const { settings, ready } = useSettings();

  useEffect(() => {
    if (!ready) return;
    const { title, icon } = resolveCloak(settings);
    document.title = title;
    setDynamicFavicon(icon);
  }, [settings, ready]);

  useEffect(() => {
    if (!ready || !settings.closeProtection) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [ready, settings.closeProtection]);

  useEffect(() => {
    if (!ready || !settings.panicKey) return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /input|textarea|select/i.test(target.tagName)) return;
      if (event.key.toLowerCase() === settings.panicKey.toLowerCase()) {
        window.location.replace(settings.panicUrl || "https://google.com");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [ready, settings.panicKey, settings.panicUrl]);
}
