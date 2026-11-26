"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getServerHealth } from "@/services/server/health";
import type { HealthResponse } from "@/validations";

type HealthState =
  | { status: "loading" }
  | { status: "success"; data: HealthResponse }
  | { status: "error" };

export function ServerHealth() {
  const [state, setState] = useState<HealthState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      try {
        const data = await getServerHealth(controller.signal);
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: "error" });
        }
      }
    }

    void checkHealth();
    return () => controller.abort();
  }, [attempt]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Server health</CardTitle>
      </CardHeader>
      <CardContent aria-live="polite" aria-busy={state.status === "loading"}>
        {state.status === "loading" && <p>Checking server status…</p>}
        {state.status === "success" && (
          <p className="font-medium text-green-700 dark:text-green-400">
            Status: {state.data.status}
          </p>
        )}
        {state.status === "error" && (
          <p className="text-destructive">
            Unable to confirm server health. Check the connection and try again.
          </p>
        )}
      </CardContent>
      <CardFooter>
        <Button
          disabled={state.status === "loading"}
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          {state.status === "error" ? "Retry" : "Check again"}
        </Button>
      </CardFooter>
    </Card>
  );
}
