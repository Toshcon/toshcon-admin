import axios from "axios";
import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { serverClient } from "@/lib/axios/clients";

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

export async function uploadProductFile(file: File, kind: "images" | "documents", onProgress?: (percent: number) => void) {
  if (!file.size || file.size > 2 * 1024 * 1024) {
    throw new Error("Choose a non-empty file up to 2 MB.");
  }
  onProgress?.(0);
  const { data } = await serverClient.post<UploadLink>(APIS.server.uploads[kind], {
    name: file.name,
    mimeType: file.type,
    size: file.size,
  });
  try {
    await axios.put(data.uploadUrl, file, {
      headers: data.headers,
      withCredentials: false,
      timeout: 120_000,
      onUploadProgress: (event) => {
        if (event.total) onProgress?.(Math.min(99, Math.round(event.loaded * 100 / event.total)));
      },
    });
  } catch {
    throw new Error("The file could not be uploaded to storage. Please try again.");
  }
  onProgress?.(100);
  return { key: data.key, name: data.name, mimeType: data.mimeType, size: data.size };
}

export function productFileUrl(key: string) {
  return serverClient.getUri({ url: APIS.server.uploads.file, params: { key } });
}

export function uploadErrorMessage(error: unknown) {
  if (error instanceof Error && !axios.isAxiosError(error)) return error.message;
  return requestErrorMessage(error, "We couldn’t upload the file. Please try again.");
}
