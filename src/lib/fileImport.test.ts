import { describe, expect, it } from "vitest";
import {
  MAX_IMPORT_FILE_BYTES,
  importFileText,
  validateImportFile,
} from "./fileImport";

describe("validateImportFile", () => {
  it("accepts supported TXT and MD files within size limit", () => {
    expect(
      validateImportFile({ name: "notes.txt", size: 512, type: "text/plain" }),
    ).toEqual({ ok: true });

    expect(
      validateImportFile({ name: "README.MD", size: 256, type: "" }),
    ).toEqual({ ok: true });
  });

  it("rejects unsupported file formats including PDF and images", () => {
    expect(
      validateImportFile({
        name: "document.pdf",
        size: 2048,
        type: "application/pdf",
      }).ok,
    ).toBe(false);

    expect(
      validateImportFile({
        name: "image.png",
        size: 2048,
        type: "image/png",
      }).ok,
    ).toBe(false);
  });

  it("rejects empty files and files exceeding 3 MB", () => {
    expect(
      validateImportFile({ name: "empty.txt", size: 0, type: "text/plain" }).ok,
    ).toBe(false);

    expect(
      validateImportFile({
        name: "huge.md",
        size: MAX_IMPORT_FILE_BYTES + 1,
        type: "text/markdown",
      }).ok,
    ).toBe(false);
  });
});

describe("importFileText", () => {
  it("reads UTF-8 text and markdown files cleanly", async () => {
    const file = new File(["\uFEFFسلام دنیا\r\nخط دوم"], "sample.md", {
      type: "text/markdown",
    });

    const result = await importFileText(file);
    expect(result).toEqual({
      ok: true,
      text: "سلام دنیا\nخط دوم",
      fileName: "sample.md",
    });
  });

  it("rejects whitespace-only text files", async () => {
    const file = new File(["   \n\t  "], "blank.txt", { type: "text/plain" });
    const result = await importFileText(file);
    expect(result.ok).toBe(false);
  });
});