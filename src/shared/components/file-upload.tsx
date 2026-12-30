"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  AlertCircle,
  CloudUpload,
  FileImage,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
  X
} from "lucide-react";

type FileUploadProps = {
  label?: string;
  hint?: string;
  accept?: string;
  maxSizeMb?: number;
  disabled?: boolean;
  busy?: boolean;
  busyText?: string;
  file?: File | null;
  onFileChange?: (file: File | null) => void;
  onUpload?: (file: File) => Promise<void> | void;
  className?: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function extensionOf(name: string) {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index).toLowerCase() : "";
}

function FileTypeIcon({ file }: { file: File }) {
  const extension = extensionOf(file.name);
  if ([".xlsx", ".xls", ".csv"].includes(extension)) return <FileSpreadsheet className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
  if ([".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(extension)) return <FileImage className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
  return <FileText className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
}

export function FileUpload({
  label,
  hint = "点击选择文件，或将文件拖拽到此处",
  accept,
  maxSizeMb,
  disabled = false,
  busy = false,
  busyText = "处理中…",
  file,
  onFileChange,
  onUpload,
  className = ""
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [internalFile, setInternalFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const controlled = file !== undefined;
  const currentFile = controlled ? file : internalFile;
  const locked = disabled || busy;

  function validate(candidate: File) {
    const allowed = (accept ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.startsWith("."));
    if (allowed.length > 0 && !allowed.includes(extensionOf(candidate.name))) {
      return `不支持的文件格式，请选择 ${allowed.join("、")} 文件`;
    }
    if (maxSizeMb && candidate.size > maxSizeMb * 1024 * 1024) {
      return `文件大小不能超过 ${maxSizeMb} MB`;
    }
    return "";
  }

  async function pick(candidate: File | undefined) {
    if (!candidate || locked) return;
    const problem = validate(candidate);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    if (controlled) {
      onFileChange?.(candidate);
      return;
    }
    setInternalFile(candidate);
    if (!onUpload) return;
    try {
      await onUpload(candidate);
      setInternalFile(null);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "上传失败，请重试");
    }
  }

  function clear() {
    setError("");
    if (controlled) onFileChange?.(null);
    else setInternalFile(null);
  }

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current += 1;
    if (!locked) setDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (locked) return;
    void pick(event.dataTransfer.files?.[0]);
  }

  return (
    <div className={className}>
      {label ? <span className="label">{label}</span> : null}
      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`rounded-lg border border-dashed transition-colors duration-150 ${
          dragging
            ? "border-brand-500 bg-brand-50/70 dark:bg-brand-500/10"
            : "border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/30 dark:hover:bg-brand-500/5"
        } ${locked ? "opacity-75" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={accept}
          disabled={locked}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void pick(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {currentFile ? (
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-brand-600">
              {busy ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <FileTypeIcon file={currentFile} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-slate-800">{currentFile.name}</div>
              <div className="mt-0.5 text-xs text-slate-500">
                {busy ? busyText : formatSize(currentFile.size)}
              </div>
            </div>
            {!locked ? (
              <button
                type="button"
                aria-label={`移除 ${currentFile.name}`}
                title="移除文件"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                onClick={clear}
              >
                <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            disabled={locked}
            onClick={() => inputRef.current?.click()}
            className="flex w-full items-center gap-3.5 px-4 py-4 text-left disabled:cursor-not-allowed"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand-100 bg-brand-50 text-brand-600 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
              <CloudUpload className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-slate-800">点击选择文件，或拖拽到此处</span>
              <span className="mt-0.5 block truncate text-xs text-slate-500">{hint}</span>
            </span>
            <span className="btn-secondary btn-xs pointer-events-none hidden shrink-0 sm:inline-flex">浏览文件</span>
          </button>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-red-600" role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
