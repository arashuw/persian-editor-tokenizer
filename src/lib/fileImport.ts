export const MAX_IMPORT_FILE_BYTES = 3 * 1024 * 1024; // 3 MB
export const SUPPORTED_EXTENSIONS = [".txt", ".md"] as const;

export type FileValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export interface FileImportSuccess {
  ok: true;
  text: string;
  fileName: string;
}

export interface FileImportFailure {
  ok: false;
  error: string;
}

export type FileImportResult = FileImportSuccess | FileImportFailure;

function isSupportedTextFile(file: Pick<File, "name" | "type">): boolean {
  const lowerName = file.name.trim().toLowerCase();

  if (lowerName.endsWith(".txt") || lowerName.endsWith(".md")) {
    return true;
  }

  return file.type === "text/plain" || file.type === "text/markdown";
}

export function validateImportFile(
  file: Pick<File, "name" | "size" | "type">,
): FileValidationResult {
  if (!isSupportedTextFile(file)) {
    return {
      ok: false,
      error: "فقط فایل‌های متنی با پسوند TXT و MD پشتیبانی می‌شوند.",
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      error: "فایل انتخاب‌شده خالی است.",
    };
  }

  if (file.size > MAX_IMPORT_FILE_BYTES) {
    return {
      ok: false,
      error: "حجم فایل نباید بیشتر از ۳ مگابایت باشد.",
    };
  }

  return { ok: true };
}

export async function importFileText(file: File): Promise<FileImportResult> {
  const validation = validateImportFile(file);
  if (!validation.ok) {
    return validation;
  }

  try {
    const raw = await file.text();
    const cleaned = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");

    if (cleaned.trim().length === 0) {
      return {
        ok: false,
        error: "فایل متنی انتخاب‌شده بدون محتوا است.",
      };
    }

    return {
      ok: true,
      text: cleaned,
      fileName: file.name,
    };
  } catch {
    return {
      ok: false,
      error: "خواندن فایل متنی با خطا مواجه شد.",
    };
  }
}