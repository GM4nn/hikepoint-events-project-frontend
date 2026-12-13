"use client";

import { useEffect, useRef, useState } from "react";
import {
  getGuestUploadStatus,
  uploadGuests,
  type GuestUploadRowError,
  type GuestUploadStatus,
} from "@/lib/api";

export type GuestUploadStatusView = "processing" | "success" | "warning" | "error";

export type GuestUploadItem = {
  id: string;
  file: string;
  status: GuestUploadStatusView;
  progress: number;
  created: number;
  summary: string;
  errors: string[];
};

const SSE_URL = process.env.NEXT_PUBLIC_SSE_URL ?? "http://127.0.0.1:8001";

type BatchEvent = {
  job_id: string;
  total_batches: number;
  processed_rows: number;
  created_rows: number;
  errors: GuestUploadRowError[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeLocalId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatErrors(errors: GuestUploadRowError[]) {
  return errors.map((error) => `Fila ${error.row}: ${error.reason}`);
}

function finalize(result: GuestUploadStatus): Partial<GuestUploadItem> {
  const errors = formatErrors(result.errors);

  if (errors.length === 0) {
    return {
      status: "success",
      progress: 100,
      created: result.created_rows,
      summary: `${result.created_rows} ${result.created_rows === 1 ? "invitado creado" : "invitados creados"}`,
      errors: [],
    };
  }

  return {
    status: result.created_rows > 0 ? "warning" : "error",
    progress: 100,
    created: result.created_rows,
    summary:
      result.created_rows > 0
        ? `${result.created_rows} creados, ${errors.length} omitidos`
        : "No se pudo importar",
    errors,
  };
}

export function useGuestUploads(eventCode: string, onImported?: () => void) {
  const [items, setItems] = useState<GuestUploadItem[]>([]);
  const mounted = useRef(true);
  const sources = useRef<Map<string, EventSource>>(new Map());

  useEffect(() => {
    mounted.current = true;
    const openSources = sources.current;
    return () => {
      mounted.current = false;
      openSources.forEach((source) => source.close());
      openSources.clear();
    };
  }, []);

  function updateItem(id: string, patch: Partial<GuestUploadItem>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function watchTask(taskId: string) {
    const url = `${SSE_URL}/sse_task_${taskId}`;
    console.log("[sse] connecting", url);
    const source = new EventSource(url);
    sources.current.set(taskId, source);

    source.onopen = () => console.log("[sse] open", taskId);

    let receivedBatches = 0;
    let processedRows = 0;
    let createdRows = 0;
    let errors: GuestUploadRowError[] = [];

    const finish = async (totalBatches: number) => {
      if (sources.current.get(taskId) !== source) return;
      console.log("[sse] finish", taskId, totalBatches);
      source.close();
      sources.current.delete(taskId);

      await sleep(800);

      let result: GuestUploadStatus | null = null;
      try {
        result = await getGuestUploadStatus(taskId);
      } catch {
        result = null;
      }
      if (!mounted.current) return;

      console.log("[sse] final status", result);
      updateItem(
        taskId,
        result && result.status === "COMPLETED"
          ? finalize(result)
          : finalize({
              job_id: taskId,
              status: "COMPLETED",
              completed_batches: totalBatches,
              total_batches: totalBatches,
              processed_rows: processedRows,
              created_rows: createdRows,
              errors,
            }),
      );
      onImported?.();
    };

    source.addEventListener("batch_processed", (event) => {
      const raw = (event as MessageEvent).data;
      //console.log("[sse] raw", raw);
      const payload = JSON.parse(raw) as BatchEvent;
      console.log("[sse] batch_processed", payload);

      receivedBatches += 1;
      processedRows += payload.processed_rows;
      createdRows += payload.created_rows;
      errors = [...errors, ...payload.errors];

      const progress =
        payload.total_batches > 0
          ? Math.min(99, Math.round((receivedBatches / payload.total_batches) * 100))
          : 0;

      updateItem(taskId, {
        progress,
        created: createdRows,
        summary: `${createdRows} ${createdRows === 1 ? "invitado cargado" : "invitados cargados"}`,
        errors: formatErrors(errors),
      });

      if (payload.total_batches > 0 && receivedBatches >= payload.total_batches) {
        void finish(payload.total_batches);
      }
    });

    source.onerror = () => {
      console.log("[sse] error", taskId, "readyState =", source.readyState);
      if (!mounted.current) return;
      updateItem(taskId, { summary: "Reconectando…" });
    };
  }

  async function upload(file: File) {
    const localId = makeLocalId();

    setItems((prev) => [
      {
        id: localId,
        file: file.name,
        status: "processing",
        progress: 0,
        created: 0,
        summary: "Subiendo archivo…",
        errors: [],
      },
      ...prev,
    ]);

    try {
      const created = await uploadGuests(eventCode, file);
      console.log("[upload] created", created);
      if (!mounted.current) return;

      setItems((prev) =>
        prev.map((item) =>
          item.id === localId
            ? { ...item, id: created.task_id, summary: "En cola…" }
            : item,
        ),
      );
      watchTask(created.task_id);
    } catch (err) {
      if (!mounted.current) return;
      const message = err instanceof Error ? err.message : "No se pudo subir el archivo";
      setItems((prev) =>
        prev.map((item) =>
          item.id === localId
            ? {
                ...item,
                status: "error",
                progress: 100,
                summary: "No se pudo subir",
                errors: [message],
              }
            : item,
        ),
      );
    }
  }

  return { items, upload };
}
