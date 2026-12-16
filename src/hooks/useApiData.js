import { useCallback, useEffect, useState } from "react";
import { requestApi } from "../api";

export default function useApiData(path) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();

    async function load() {
      try {
        const data = await requestApi(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ path, data });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ path, error });
      }
    }

    load();
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => {
    setResult(null);
    setAttempt((current) => current + 1);
  }, []);

  const current = result?.path === path ? result : null;
  return { data: current?.data, error: current?.error, loading: Boolean(path && !current), retry };
}
