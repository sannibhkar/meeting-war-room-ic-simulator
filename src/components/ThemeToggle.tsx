"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Moon, Monitor, Sun } from "lucide-react";
import { playButtonClick, playToggleSwitch } from "@/lib/soundEffects";

type ThemeMode = "light" | "dark";
type ThemeSnapshot = `${ThemeMode}:${"auto" | "manual"}`;

const STORAGE_KEY = "warroom-theme";
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((cb) => cb());
}

function getStoredOverride(): ThemeMode | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "dark" || val === "light" ? val : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): ThemeMode {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getSnapshot(): ThemeSnapshot {
  const override = getStoredOverride();
  if (override) return `${override}:manual`;
  return `${getSystemTheme()}:auto`;
}

function getServerSnapshot(): ThemeSnapshot | null {
  return null;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const mq =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;
  const onMediaChange = () => callback();
  mq?.addEventListener("change", onMediaChange);
  return () => {
    listeners.delete(callback);
    mq?.removeEventListener("change", onMediaChange);
  };
}

function applyDomTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function ThemeToggle() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [pulseCount, setPulseCount] = useState(0);

  const [theme, source] = snapshot
    ? (snapshot.split(":") as [ThemeMode, "auto" | "manual"])
    : [null, null];

  useEffect(() => {
    if (theme) {
      applyDomTheme(theme);
    }
  }, [theme]);

  if (!snapshot || !theme) {
    return (
      <div
        className="h-9 w-28 border-2 border-line bg-surface-muted/60"
        aria-hidden="true"
      />
    );
  }

  const isAuto = source === "auto";

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    playToggleSwitch(next === "dark");
    setPulseCount((c) => c + 1);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
    applyDomTheme(next);
    emitChange();
  };

  const resetToAuto = () => {
    playButtonClick();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
    applyDomTheme(getSystemTheme());
    emitChange();
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === "dark" ? "Morning Boardroom (light)" : "Night War Room (dark)"} mode`}
        title={theme === "dark" ? "Switch to Morning Boardroom" : "Switch to Night War Room"}
        className="relative pixel-btn inline-flex h-9 items-center gap-1.5 sm:gap-2 border-2 border-line-strong bg-surface px-2 sm:px-3 font-pixel text-[9px] sm:text-[10px] tracking-wider text-ink pixel-shadow-sm cursor-pointer overflow-visible"
      >
        {pulseCount > 0 && (
          <span
            key={pulseCount}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border-2 animate-sfx-ring-burst"
            style={{ borderColor: theme === "dark" ? "#FBBF24" : "#F59E0B" }}
          />
        )}
        {theme === "dark" ? (
          <>
            <Moon
              key={`m-${pulseCount}`}
              className={`h-3.5 w-3.5 text-amber-400 ${pulseCount > 0 ? "animate-sfx-wiggle" : ""}`}
              strokeWidth={2.2}
            />
            <span className="hidden sm:inline">NIGHT</span>
          </>
        ) : (
          <>
            <Sun
              key={`s-${pulseCount}`}
              className={`h-3.5 w-3.5 text-amber-500 ${pulseCount > 0 ? "animate-sfx-wiggle" : ""}`}
              strokeWidth={2.2}
            />
            <span className="hidden sm:inline">MORNING</span>
          </>
        )}
      </button>

      {!isAuto && (
        <button
          type="button"
          onClick={resetToAuto}
          title="Re-sync automatically with device theme"
          aria-label="Reset theme to follow device preference"
          className="inline-flex h-9 w-9 items-center justify-center border-2 border-line bg-surface-muted text-ink-muted hover:border-line-strong hover:text-ink transition-colors cursor-pointer"
        >
          <Monitor className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
