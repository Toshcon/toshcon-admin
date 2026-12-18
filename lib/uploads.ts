import axios from "axios";
import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { adminClient } from "@/lib/axios/admin-client";

export interface UploadedFile {
  key: string;
  name: string;
  mimeType: string;
  size: number;
}

interface UploadLink extends UploadedFile {
  uploadUrl: string;
  headers: Record<string, string>;
  expiresIn: number;
}

export function uploadFileLimit(file: File, kind: "images" | "documents") {
  return (
    (kind === "documents" && /\.pdf$/i.test(file.name) ? 20 : 20) * 1024 * 1024
  );
}

export async function uploadProductFile(
  file: File,
  kind: "images" | "documents",
  onProgress?: (percent: number) => void,
) {
  const limit = uploadFileLimit(file, kind);
  if (!file.size || file.size > limit) {
    throw new Error(
      `Choose a non-empty file up to ${limit / (1024 * 1024)} MB.`,
    );
  }
  onProgress?.(0);
  const { data } = await adminClient.post<UploadLink>(
    APIS.admin.uploads.create,
    {
      kind,
      name: file.name,
      mimeType: file.type,
      size: file.size,
    },
  );
  try {
    await axios.put(data.uploadUrl, file, {
      headers: data.headers,
      withCredentials: false,
      timeout: 120_000,
      onUploadProgress: (event) => {
        if (event.total)
          onProgress?.(
            Math.min(99, Math.round((event.loaded * 100) / event.total)),
          );
      },
    });
  } catch {
    throw new Error(
      "The file could not be uploaded to storage. Please try again.",
    );
  }
  onProgress?.(100);
  return {
    key: data.key,
    name: data.name,
    mimeType: data.mimeType,
    size: data.size,
  };
}

export function productFileUrl(key: string) {
  return adminClient.getUri({ url: APIS.admin.uploads.file, params: { key } });
}

export function uploadErrorMessage(error: unknown) {
  if (error instanceof Error && !axios.isAxiosError(error))
    return error.message;
  return requestErrorMessage(
    error,
    "We couldn’t upload the file. Please try again.",
  );
}
