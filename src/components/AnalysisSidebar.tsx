"use client";

import { Check } from "lucide-react";
import type { DigitStyle, NormalizeOptions } from "@/lib/normalizer";
import type { TextAnalysis } from "@/lib/tokenizer";

export type ActiveNormalizeOptions = Required<NormalizeOptions>;

interface AnalysisSidebarProps {
  analysis: TextAnalysis;
  options: ActiveNormalizeOptions;
  onChangeOptions: (next: ActiveNormalizeOptions) => void;
}

const faNumber = new Intl.NumberFormat("fa-IR");

const BOOLEAN_RULES: Array<{
  key: "characters" | "zwnj" | "spacing";
  label: string;
  description: string;
}> = [
  {
    key: "characters",
    label: "یکسان‌سازی حروف",
    description: "تبدیل حروف عربی ي و ك به ی و ک فارسی",
  },
  {
    key: "zwnj",
    label: "اصلاح نیم‌فاصله",
    description: "تنظیم نیم‌فاصله برای پیشوندها و پسوندهای رایج",
  },
  {
    key: "spacing",
    label: "فاصله و علائم نگارشی",
    description: "حذف فاصله‌های اضافه و تنظیم ویرگول و نقطه",
  },
];

const DIGIT_OPTIONS: Array<{ value: DigitStyle | false; label: string }> = [
  { value: "fa", label: "فارسی" },
  { value: "en", label: "انگلیسی" },
  { value: false, label: "بدون تغییر" },
];

export function AnalysisSidebar({
  analysis,
  options,
  onChangeOptions,
}: AnalysisSidebarProps) {
  const totalMeasured =
    analysis.persianChars + analysis.latinChars + analysis.otherChars;

  const persianPct =
    totalMeasured > 0 ? (analysis.persianChars / totalMeasured) * 100 : 0;
  const latinPct =
    totalMeasured > 0 ? (analysis.latinChars / totalMeasured) * 100 : 0;
  const otherPct =
    totalMeasured > 0 ? (analysis.otherChars / totalMeasured) * 100 : 0;

  const statRows = [
    { label: "کلمه", value: analysis.words },
    { label: "کاراکتر", value: analysis.characters },
    { label: "کاراکتر بدون فاصله", value: analysis.charactersNoSpaces },
    { label: "خط", value: analysis.lines },
    { label: "پاراگراف", value: analysis.paragraphs },
  ];

  function toggleBooleanRule(key: "characters" | "zwnj" | "spacing") {
    onChangeOptions({
      ...options,
      [key]: !options[key],
    });
  }

  function setDigitStyle(value: DigitStyle | false) {
    onChangeOptions({
      ...options,
      digits: value,
    });
  }

  return (
    <aside
      aria-label="تحلیل متن و تنظیمات استانداردسازی"
      className="flex flex-col gap-4"
    >
      {/* کارت اصلی: شمارش دقیق توکن و نوار ترکیب متن */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[14px] font-medium text-[var(--text-secondary)]">
            تعداد توکن
          </h2>
          <span className="text-[13px] text-[var(--text-muted)]">
            دقیق (<bdi dir="ltr">o200k_base</bdi>)
          </span>
        </div>

        <p className="mt-3 text-[32px] font-medium leading-none tabular-nums text-[var(--accent)]">
          {faNumber.format(analysis.estimatedTokens)}
        </p>

        {/* نوار افقی ترکیب کاراکترها */}
        <div className="mt-5">
          <div
            role="img"
            aria-label={`ترکیب متن: ${faNumber.format(Math.round(persianPct))} درصد فارسی، ${faNumber.format(Math.round(latinPct))} درصد لاتین و ${faNumber.format(Math.round(otherPct))} درصد سایر`}
            className="flex h-2 w-full overflow-hidden rounded bg-[var(--bg-raised)]"
          >
            {totalMeasured > 0 && (
              <>
                <div
                  style={{ width: `${persianPct}%` }}
                  className="h-full bg-[var(--accent)]"
                />
                <div
                  style={{ width: `${latinPct}%` }}
                  className="h-full bg-[var(--text-secondary)]"
                />
                <div
                  style={{ width: `${otherPct}%` }}
                  className="h-full bg-[var(--border-strong)]"
                />
              </>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2 text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--accent)]"
                />
                <span>فارسی</span>
              </span>
              <span className="tabular-nums text-[var(--text-primary)]">
                {faNumber.format(analysis.persianChars)}{" "}
                <span className="text-[var(--text-muted)]">
                  ({faNumber.format(Math.round(persianPct))}٪)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--text-secondary)]"
                />
                <span>لاتین و ارقام انگلیسی</span>
              </span>
              <span className="tabular-nums text-[var(--text-primary)]">
                {faNumber.format(analysis.latinChars)}{" "}
                <span className="text-[var(--text-muted)]">
                  ({faNumber.format(Math.round(latinPct))}٪)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--border-strong)]"
                />
                <span>فاصله، علائم و سایر</span>
              </span>
              <span className="tabular-nums text-[var(--text-primary)]">
                {faNumber.format(analysis.otherChars)}{" "}
                <span className="text-[var(--text-muted)]">
                  ({faNumber.format(Math.round(otherPct))}٪)
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* کارت آمار ساختار متن */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-[14px] font-medium text-[var(--text-secondary)]">
          آمار متن
        </h2>

        <dl className="mt-3 divide-y divide-[var(--border-hairline)]">
          {statRows.map((row) => (
            <div
              key={row.label}
              className="flex h-9 items-center justify-between gap-4 text-[14px]"
            >
              <dt className="text-[var(--text-secondary)]">{row.label}</dt>
              <dd className="text-end font-medium tabular-nums text-[var(--text-primary)]">
                {faNumber.format(row.value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* کارت تنظیمات قوانین استانداردسازی */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-[14px] font-medium text-[var(--text-secondary)]">
          قوانین استانداردسازی
        </h2>

        <div className="mt-3 flex flex-col gap-2">
          {BOOLEAN_RULES.map((rule) => {
            const checked = options[rule.key];

            return (
              <button
                key={rule.key}
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => toggleBooleanRule(rule.key)}
                className="flex w-full cursor-pointer items-start gap-3 rounded-lg border border-transparent px-2 py-2 text-start transition-[background-color,border-color] duration-150 ease-[var(--ease-standard)] hover:bg-[var(--bg-raised)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-[background-color,border-color,color] duration-150 ease-[var(--ease-standard)] ${
                    checked
                      ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                      : "border-[var(--border-strong)] bg-transparent text-transparent"
                  }`}
                >
                  <Check size={16} strokeWidth={1.5} />
                </span>

                <span className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-medium leading-snug text-[var(--text-primary)]">
                    {rule.label}
                  </span>
                  <span className="text-[13px] leading-snug text-[var(--text-muted)]">
                    {rule.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* انتخابگر نوع ارقام */}
        <div className="mt-4 border-t border-[var(--border-hairline)] pt-4">
          <span
            id="digit-style-label"
            className="block text-[13px] font-medium text-[var(--text-secondary)]"
          >
            تبدیل ارقام
          </span>

          <div
            role="radiogroup"
            aria-labelledby="digit-style-label"
            className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-1"
          >
            {DIGIT_OPTIONS.map((item) => {
              const selected = options.digits === item.value;

              return (
                <button
                  key={String(item.value)}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDigitStyle(item.value)}
                  className={`h-8 cursor-pointer rounded-lg text-[13px] font-medium transition-[background-color,border-color,color] duration-150 ease-[var(--ease-standard)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    selected
                      ? "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </aside>
  );
}