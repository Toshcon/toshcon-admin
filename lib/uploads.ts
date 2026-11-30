import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { serverClient } from "@/lib/axios/clients";

export interface UploadedFile {
  key: string;
  name: string;
  mimeType: string;
  size: number;
}

export async function uploadProductFile(file: File, kind: "images" | "documents", onProgress?: (percent: number) => void) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await serverClient.post<UploadedFile>(APIS.server.uploads[kind], form, {
    timeout: 120_000,
    onUploadProgress: (event) => {
      if (event.total) onProgress?.(Math.round(event.loaded * 100 / event.total));
    },
  });
  return data;
}

export function productFileUrl(key: string) {
  return serverClient.getUri({ url: APIS.server.uploads.file, params: { key } });
}

export function uploadErrorMessage(error: unknown) {
  return requestErrorMessage(error, "We couldn’t upload the file. Please try again.");
}
