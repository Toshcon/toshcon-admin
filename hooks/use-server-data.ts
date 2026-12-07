"use client";

import { useEffect, useState } from "react";

type ServerDataState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown };

export function useServerData<T>(load: (signal?: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<ServerDataState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const reload = () => { setState({ status: "loading" }); setAttempt((current) => current + 1); };
    window.addEventListener("directory-updated", reload);
    return () => window.removeEventListener("directory-updated", reload);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ status: "success", data }); },
      (error: unknown) => { if (!controller.signal.aborted) setState({ status: "error", error }); },
    );
    return () => controller.abort();
  }, [attempt, load]);

  function refresh() {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { state, refresh };
}
