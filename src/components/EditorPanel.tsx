"use client";

import type { KeyboardEvent } from "react";
import { Check, Copy, FileText, Trash2, Undo2 } from "lucide-react";

export interface NormalizationDiff {
  changed: boolean;
  charactersDelta: number;
  zwnjDelta: number;
  tokensDelta: number;
}

interface EditorPanelProps {
  text: string;
  onChange: (value: string) => void;
  onNormalize: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onCopy: () => void;
  copied: boolean;
  onInsertSample: () => void;
  onClear: () => void;
  lastDiff: NormalizationDiff | null;
  zwnjCount: number;
}

const faNumber = new Intl.NumberFormat("fa-IR");

function formatSignedDelta(delta: number): string {
  if (delta === 0) {
    return faNumber.format(0);
  }
  const sign = delta > 0 ? "+" : "-";
  return `${sign}${faNumber.format(Math.abs(delta))}`;
}

export function EditorPanel({
  text,
  onChange,
  onNormalize,
  onUndo,
  canUndo,
  onCopy,
  copied,
  onInsertSample,
  onClear,
  lastDiff,
  zwnjCount,
}: EditorPanelProps) {
  const isEmpty = text.length === 0;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (!isEmpty) {
        onNormalize();
      }
    }
  }

  return (
    <section
      aria-label="ویراستار متن فارسی"
      className="flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
    >
      {/* نوار ابزار بالای ویراستار */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNormalize}
            disabled={isEmpty}
            className="inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-lg bg-[var(--btn-primary-bg)] px-4 text-[14px] font-medium text-[var(--btn-primary-text)] transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-standard)] hover:bg-[var(--btn-primary-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span>استانداردسازی متن</span>
            <kbd
              dir="ltr"
              className="hidden rounded border border-current/20 px-1.5 py-0.5 font-mono text-[12px] leading-none opacity-80 sm:inline-block"
            >
              Ctrl+Enter
            </kbd>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-[background-color,border-color,opacity,transform] duration-150 ease-[var(--ease-standard)] hover:border-[var(--border-strong)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Undo2
              size={16}
              strokeWidth={1.5}
              className="scale-x-[-1] text-[var(--text-secondary)]"
            />
            <span>بازگردانی</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onInsertSample}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-transparent px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-standard)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <FileText
              size={16}
              strokeWidth={1.5}
              className="text-[var(--text-muted)]"
            />
            <span>متن نمونه</span>
          </button>

          <button
            type="button"
            onClick={onCopy}
            disabled={isEmpty}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-transparent px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,opacity,transform] duration-150 ease-[var(--ease-standard)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {copied ? (
              <Check
                size={16}
                strokeWidth={1.5}
                className="text-[var(--positive)]"
              />
            ) : (
              <Copy
                size={16}
                strokeWidth={1.5}
                className="text-[var(--text-muted)]"
              />
            )}
            <span>{copied ? "کپی شد" : "کپی"}</span>
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={isEmpty}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-transparent px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,opacity,transform] duration-150 ease-[var(--ease-standard)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] hover:text-[var(--negative)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Trash2
              size={16}
              strokeWidth={1.5}
              className="text-[var(--text-muted)]"
            />
            <span>پاک کردن</span>
          </button>
        </div>
      </div>

      {/* فضای تایپ متن */}
      <label htmlFor="persian-editor-input" className="sr-only">
        متن فارسی برای ویرایش و تخمین توکن
      </label>
      <textarea
        id="persian-editor-input"
        dir="rtl"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="متن فارسی را اینجا بنویسید یا جای‌گذاری کنید"
        className="min-h-[360px] w-full flex-1 resize-y bg-transparent p-5 text-start text-[15px] leading-[1.7] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none lg:min-h-[460px]"
      />

      {/* نوار وضعیت پایین: گزارش تغییرات و نشانگر نیم‌فاصله */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-[var(--border-hairline)] bg-[var(--bg-raised)] px-4 py-3 text-[13px] text-[var(--text-secondary)]">
        <div className="flex flex-wrap items-center gap-4">
          {lastDiff === null ? (
            <span className="text-[var(--text-muted)]">
              آماده برای استانداردسازی
            </span>
          ) : !lastDiff.changed ? (
            <span>متن با قوانین فعال هم‌خوان است</span>
          ) : (
            <>
              <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--positive)]"
                />
                <span>اصلاح انجام شد</span>
              </span>

              <span className="border-s border-[var(--border-hairline)] ps-4">
                کاراکتر:{" "}
                <bdi
                  dir="ltr"
                  className="font-medium tabular-nums text-[var(--text-primary)]"
                >
                  {formatSignedDelta(lastDiff.charactersDelta)}
                </bdi>
              </span>

              <span>
                نیم‌فاصله:{" "}
                <bdi
                  dir="ltr"
                  className="font-medium tabular-nums text-[var(--text-primary)]"
                >
                  {formatSignedDelta(lastDiff.zwnjDelta)}
                </bdi>
              </span>

              <span>
                توکن:{" "}
                <bdi
                  dir="ltr"
                  className="font-medium tabular-nums text-[var(--text-primary)]"
                >
                  {formatSignedDelta(lastDiff.tokensDelta)}
                </bdi>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <span>
            نیم‌فاصله (<bdi dir="ltr">ZWNJ</bdi>):
          </span>
          <span className="font-medium tabular-nums text-[var(--text-primary)]">
            {faNumber.format(zwnjCount)}
          </span>
        </div>
      </div>
    </section>
  );
}