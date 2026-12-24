"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { normalizePersianText } from "@/lib/normalizer";
import { analyzeText } from "@/lib/tokenizer";
import { TopBar, type Theme } from "@/components/TopBar";
import {
  EditorPanel,
  type NormalizationDiff,
} from "@/components/EditorPanel";
import {
  AnalysisSidebar,
  type ActiveNormalizeOptions,
} from "@/components/AnalysisSidebar";

const SAMPLE_TEXT = `سلام ،   اين يك متن نمونه براي بررسي ويراستار فارسي است.نسخه 2.5 اين ابزار مي تواند حروف عربي، كتاب ها و پسوندهاي بزرگ تر و سريع ترين را استاندارد كند.

همچنين نشاني https://example.com/docs و ساعت 14:30 ساختار درست خود را حفظ مي كنند و تخمين توكن براي مدل هاي زباني مانند Gemini و GPT به صورت زنده محاسبه مي شود.`;

const DEFAULT_OPTIONS: ActiveNormalizeOptions = {
  characters: true,
  digits: "fa",
  zwnj: true,
  spacing: true,
};

export default function HomePage() {
  const [theme, setTheme] = useState<Theme>("light");
  const [text, setText] = useState("");
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [lastDiff, setLastDiff] = useState<NormalizationDiff | null>(null);
  const [copied, setCopied] = useState(false);
  const [options, setOptions] =
    useState<ActiveNormalizeOptions>(DEFAULT_OPTIONS);

  const copyTimeoutRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzeText(text), [text]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleTextChange(nextValue: string) {
    setText(nextValue);
    if (lastDiff !== null) {
      setLastDiff(null);
    }
  }

  function handleNormalize() {
    if (text.length === 0) {
      return;
    }

    const normalized = normalizePersianText(text, options);
    const changed = normalized !== text;

    if (changed) {
      const after = analyzeText(normalized);
      setPreviousText(text);
      setText(normalized);
      setLastDiff({
        changed: true,
        charactersDelta: after.characters - analysis.characters,
        zwnjDelta: after.zwnjCount - analysis.zwnjCount,
        tokensDelta: after.estimatedTokens - analysis.estimatedTokens,
      });
    } else {
      setLastDiff({
        changed: false,
        charactersDelta: 0,
        zwnjDelta: 0,
        tokensDelta: 0,
      });
    }
  }

  function handleUndo() {
    if (previousText === null) {
      return;
    }

    setText(previousText);
    setPreviousText(null);
    setLastDiff(null);
  }

  async function handleCopy() {
    if (text.length === 0) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);

      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }

      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      // در صورت محدودیت دسترسی کلیپ‌بورد در مرورگر، بدون خطا ادامه می‌دهیم
    }
  }

  function handleInsertSample() {
    if (text.length > 0 && text !== SAMPLE_TEXT) {
      setPreviousText(text);
    }
    setText(SAMPLE_TEXT);
    setLastDiff(null);
  }

  function handleClear() {
    if (text.length === 0) {
      return;
    }

    setPreviousText(text);
    setText("");
    setLastDiff(null);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <EditorPanel
            text={text}
            onChange={handleTextChange}
            onNormalize={handleNormalize}
            onUndo={handleUndo}
            canUndo={previousText !== null}
            onCopy={handleCopy}
            copied={copied}
            onInsertSample={handleInsertSample}
            onClear={handleClear}
            lastDiff={lastDiff}
            zwnjCount={analysis.zwnjCount}
          />

          <AnalysisSidebar
            analysis={analysis}
            options={options}
            onChangeOptions={setOptions}
          />
        </div>
      </main>
    </div>
  );
}