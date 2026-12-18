"use client";

import { Button, Input, Label } from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import Image from "next/image";
import { useId, useRef, useState, useCallback } from "react";
import {
  productFileUrl,
  uploadErrorMessage,
  uploadProductFile,
} from "@/lib/uploads";
import { ImageOff } from "lucide-react";

export function BannerUpload({
  value,
  onChange,
  onLoadingChange,
}: {
  value: string | null;
  onChange: (key: string | null) => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const inputId = useId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const uploading = useRef(false);

  async function upload(file: File) {
    if (uploading.current) return;
    setError("");
    if (
      !/\.(png|jpe?g|webp|gif|avif)$/i.test(file.name) ||
      file.size === 0 ||
      file.size > 20 * 1024 * 1024
    ) {
      setError("Choose a PNG, JPG, WebP, GIF, or AVIF image up to 20 MB.");
      return;
    }
    uploading.current = true;
    setLoading(true);
    setFileName(file.name);
    setProgress(0);
    onLoadingChange(true);
    try {
      const uploaded = await uploadProductFile(file, "images", setProgress);
      onChange(uploaded.key);
    } catch (error) {
      setError(uploadErrorMessage(error));
    } finally {
      uploading.current = false;
      setLoading(false);
      onLoadingChange(false);
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={inputId}>Banner image</Label>
      <Input
        id={inputId}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.gif,.avif"
        disabled={loading}
        className="h-auto py-2"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
      <p className="text-xs text-muted-foreground">
        PNG, JPG, WebP, GIF, AVIF · Up to 20 MB
      </p>
      {value && (
        <div className="flex items-center gap-3">
          <StorageImage
            src={productFileUrl(value)}
            alt="Product banner"
            className="size-16 rounded border"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={() => onChange(null)}
          >
            Remove
          </Button>
        </div>
      )}
      {loading && <UploadProgress fileName={fileName} progress={progress} />}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function ImagePreview({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const imageRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) setStatus(node.naturalWidth > 0 ? "loaded" : "error");
  }, []);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        fill
        unoptimized
        sizes="(max-width: 640px) 50vw, 320px"
        ref={imageRef}
        src={src}
        alt={alt}
        draggable={false}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={`size-full object-contain transition-opacity ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
      />
      {status !== "loaded" && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-muted/40"
          role="status"
          aria-label={
            status === "loading"
              ? `Loading ${alt}`
              : `${alt} could not be loaded`
          }
        >
          {status === "loading" ? (
            <Loader className="size-4 text-muted-foreground" />
          ) : (
            <ImageOff className="size-4 text-muted-foreground" />
          )}
        </div>
      )}
    </div>
  );
}

export function StorageImage(props: {
  src: string;
  alt: string;
  className: string;
}) {
  return <ImagePreview key={props.src} {...props} />;
}

export function UploadProgress({
  fileName,
  progress,
  current = 1,
  total = 1,
}: {
  fileName: string;
  progress: number;
  current?: number;
  total?: number;
}) {
  const value = Math.min(100, Math.max(0, progress));
  const finishing = value >= 100;
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-lg border bg-muted/20 px-3 py-3"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background">
        <Loader className="size-5 text-primary" />
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-sm font-medium">{fileName}</p>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {finishing ? "Finishing…" : `${value}%`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Uploading ${fileName}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200 motion-reduce:transition-none"
            style={{ width: `${value}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {finishing ? "Saving to storage…" : "Uploading…"}
          {total > 1 ? ` · File ${current} of ${total}` : ""}
        </p>
      </div>
    </div>
  );
}
