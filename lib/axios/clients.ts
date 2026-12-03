import "server-only";
import axios from "axios";
import { env } from "@/env";

function createClient(baseURL: string) {
  return axios.create({
    baseURL,
    timeout: 10_000,
    headers: {
      Accept: "application/json",
    },
  });
}

export const serverClient = createClient(env.NEXT_PUBLIC_SERVER_BASE_URL);
export const zohoClient = createClient(env.NEXT_PUBLIC_ZOHO_BASE_URL);
