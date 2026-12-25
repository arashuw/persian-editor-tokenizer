"use client";

import type { ModelTokenEstimate } from "@/lib/tokenizer";

interface ModelComparisonCardProps {
  estimates: ModelTokenEstimate[];
}

const faInteger = new Intl.NumberFormat("fa-IR");
const faPercent = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function formatContextUsage(tokens: number, percent: number): string {
  if (tokens === 0) {
    return `${faInteger.format(0)}٪`;
  }
  if (percent < 0.01) {
    return `کمتر از ${faPercent.format(0.01)}٪`;
  }
  return `${faPercent.format(percent)}٪`;
}

export function ModelComparisonCard({ estimates }: ModelComparisonCardProps) {
  const maxTokens = estimates.reduce(
    (max, item) => (item.estimatedTokens > max ? item.estimatedTokens : max),
    0,
  );

  return (
    <section
      aria-label="مقایسه تعداد دقیق توکن در مدل‌های OpenAI"
      className="rounded-2xl border border-(--border-hairline) bg-(--bg-surface) p-5 shadow-(--shadow-sm)"
    >
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-(--text-primary)">
          مقایسه مدل‌های OpenAI
        </h2>
        <span className="text-[12px] text-(--text-muted)">
          شمارش دقیق (BPE)
        </span>
      </div>

      <div className="space-y-4">
        {estimates.map((item) => {
          const barWidth =
            maxTokens > 0
              ? Math.max(8, Math.round((item.estimatedTokens / maxTokens) * 100))
              : 0;

          return (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <bdi
                    dir="ltr"
                    className="text-[14px] font-semibold text-(--text-primary)"
                  >
                    {item.name}
                  </bdi>
                  <bdi
                    dir="ltr"
                    className="text-[11px] text-(--text-muted)"
                  >
                    {item.tokenizerFamily}
                  </bdi>
                </div>

                <div className="flex items-baseline gap-1 text-[14px] font-semibold tabular-nums text-(--text-primary)">
                  <span>{faInteger.format(item.estimatedTokens)}</span>
                  <span className="text-[11px] font-normal text-(--text-muted)">
                    توکن
                  </span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-full bg-(--bg-raised)"
              >
                <div
                  className="h-full rounded-full bg-(--accent) transition-[width] duration-200 ease-(--ease-standard)"
                  style={{ width: `${barWidth}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-(--text-secondary)">
                <span>
                  پنجره متن:{" "}
                  <bdi dir="ltr" className="font-medium tabular-nums">
                    {item.contextWindowLabel}
                  </bdi>
                </span>
                <span className="tabular-nums">
                  مصرف: {formatContextUsage(item.estimatedTokens, item.contextUsagePercent)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 border-t border-(--border-hairline) pt-3 text-[11px] leading-[1.6] text-(--text-muted)">
        شمارش توکن‌ها به‌صورت کاملاً آفلاین در مرورگر و با جداول رسمی OpenAI (
        <bdi dir="ltr">o200k_base</bdi> و <bdi dir="ltr">cl100k_base</bdi>) انجام
        می‌شود.
      </p>
    </section>
  );
}