"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { normalizePersianText } from "@/lib/normalizer";
import { analyzeText, estimateTokensByModel } from "@/lib/tokenizer";
import { importFileText } from "@/lib/fileImport";
import {
  getPersistedStateSnapshot,
  getServerStateSnapshot,
  isTextExceedingStorageLimit,
  subscribePersistedState,
  updatePersistedState,
} from "@/lib/storage";
import { TopBar } from "@/components/TopBar";
import {
  EditorPanel,
  type FileImportFeedback,
  type NormalizationDiff,
} from "@/components/EditorPanel";
import {
  AnalysisSidebar,
  type ActiveNormalizeOptions,
} from "@/components/AnalysisSidebar";
import { ModelComparisonCard } from "@/components/ModelComparisonCard";

const SAMPLE_TEXT = `سلام ،   اين يك متن نمونه براي بررسي ويراستار فارسي است.نسخه 2.5 اين ابزار مي تواند حروف عربي، كتاب ها و پسوندهاي بزرگ تر و سريع ترين را استاندارد كند.

همچنين نشاني https://example.com/docs و ساعت 14:30 ساختار درست خود را حفظ مي كنند و تخمين توكن براي مدل هاي زباني مانند Gemini و GPT به صورت زنده محاسبه مي شود.`;

export default function HomePage() {
  const { theme, text, options } = useSyncExternalStore(
    subscribePersistedState,
    getPersistedStateSnapshot,
    getServerStateSnapshot,
  );

  const [previousText, setPreviousText] = useState<string | null>(null);
  const [lastDiff, setLastDiff] = useState<NormalizationDiff | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importFeedback, setImportFeedback] =
    useState<FileImportFeedback | null>(null);

  const copyTimeoutRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzeText(text), [text]);
  const modelEstimates = useMemo(() => estimateTokensByModel(text), [text]);
  const isStorageLimitExceeded = isTextExceedingStorageLimit(text);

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
    updatePersistedState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }

  function handleTextChange(nextValue: string) {
    updatePersistedState((prev) => ({ ...prev, text: nextValue }));
    if (previousText !== null) {
      setPreviousText(null);
    }
    if (lastDiff !== null) {
      setLastDiff(null);
    }
    if (showDiff) {
      setShowDiff(false);
    }
  }

  function handleChangeOptions(nextOptions: ActiveNormalizeOptions) {
    updatePersistedState((prev) => ({ ...prev, options: nextOptions }));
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
      updatePersistedState((prev) => ({ ...prev, text: normalized }));
      setLastDiff({
        changed: true,
        beforeText: text,
        afterText: normalized,
        charactersDelta: after.characters - analysis.characters,
        zwnjDelta: after.zwnjCount - analysis.zwnjCount,
        tokensDelta: after.estimatedTokens - analysis.estimatedTokens,
      });
    } else {
      setLastDiff({ changed: false });
      setShowDiff(false);
    }
  }

  function handleUndo() {
    if (previousText === null) {
      return;
    }

    updatePersistedState((prev) => ({ ...prev, text: previousText }));
    setPreviousText(null);
    setLastDiff(null);
    setShowDiff(false);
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
    updatePersistedState((prev) => ({ ...prev, text: SAMPLE_TEXT }));
    setLastDiff(null);
    setShowDiff(false);
    setImportFeedback(null);
  }

  function handleClear() {
    if (text.length === 0) {
      return;
    }

    setPreviousText(text);
    updatePersistedState((prev) => ({ ...prev, text: "" }));
    setLastDiff(null);
    setShowDiff(false);
    setImportFeedback(null);
  }

  async function handleImportFile(file: File) {
    if (isImporting) {
      return;
    }

    setIsImporting(true);
    setImportFeedback(null);

    const result = await importFileText(file);
    setIsImporting(false);

    if (!result.ok) {
      setImportFeedback({
        kind: "error",
        message: result.error,
      });
      return;
    }

    if (text.length > 0 && text !== result.text) {
      setPreviousText(text);
    }

    updatePersistedState((prev) => ({ ...prev, text: result.text }));
    setLastDiff(null);
    setShowDiff(false);
    setImportFeedback({
      kind: "success",
      message: `فایل «${result.fileName}» با موفقیت بارگذاری شد.`,
    });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="mx-auto w-full max-w-360 flex-1 px-4 py-6 sm:px-6">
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
            onImportFile={handleImportFile}
            isImporting={isImporting}
            importFeedback={importFeedback}
            onDismissImportFeedback={() => setImportFeedback(null)}
            isStorageLimitExceeded={isStorageLimitExceeded}
            lastDiff={lastDiff}
            showDiff={showDiff}
            onToggleDiff={() => setShowDiff((prev) => !prev)}
            zwnjCount={analysis.zwnjCount}
          />

          <div className="flex flex-col gap-6">
            <AnalysisSidebar
              analysis={analysis}
              options={options}
              onChangeOptions={handleChangeOptions}
            />
            <ModelComparisonCard estimates={modelEstimates} />
          </div>
        </div>
      </main>
    </div>
  );
}