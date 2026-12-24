"use client";

import { AlignRight, Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";

interface TopBarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function TopBar({ theme, onToggleTheme }: TopBarProps) {
  const isDark = theme === "dark";

  return (
    <header className="h-14 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)]"
            aria-hidden="true"
          >
            <AlignRight
              size={16}
              strokeWidth={1.5}
              className="text-[var(--text-secondary)]"
            />
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-[16px] font-medium leading-none text-[var(--text-primary)]">
              ویراستار فارسی
            </h1>
            <span className="hidden border-s border-[var(--border-hairline)] ps-3 text-[13px] text-[var(--text-muted)] sm:inline">
              استانداردسازی متن و تخمین توکن
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-[13px] text-[var(--text-muted)] md:inline">
            پردازش محلی در مرورگر
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تیره"}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-standard)] hover:border-[var(--border-strong)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {isDark ? (
              <Sun
                size={16}
                strokeWidth={1.5}
                className="text-[var(--text-secondary)]"
              />
            ) : (
              <Moon
                size={16}
                strokeWidth={1.5}
                className="text-[var(--text-secondary)]"
              />
            )}
            <span>{isDark ? "حالت روشن" : "حالت تیره"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}