"use client";

import { useEffect, useRef, useState } from "react";
import { uploadGuests, type GuestUploadRowError } from "@/lib/api";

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

const SSE_URL = "/sse";

type BatchEvent = {
  job_id: string;
  total_batches: number;
  processed_rows: number;
  created_rows: number;
  created_tickets: number;
  errors: GuestUploadRowError[];
};

type UploadResult = {
  created_rows: number;
  created_tickets: number;
  errors: GuestUploadRowError[];
};

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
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

function finalize(result: UploadResult): Partial<GuestUploadItem> {
  const errors = formatErrors(result.errors);
  const totals = `${plural(result.created_rows, "invitado", "invitados")} y ${plural(result.created_tickets, "boleto", "boletos")}`;

  if (errors.length === 0) {
    return {
      status: "success",
      progress: 100,
      created: result.created_rows,
      summary: `Se crearon ${totals}`,
      errors: [],
    };
  }

  return {
    status: result.created_rows > 0 ? "warning" : "error",
    progress: 100,
    created: result.created_rows,
    summary:
      result.created_rows > 0
        ? `Se crearon ${totals}. Filas omitidas: ${errors.length}`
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
    const source = new EventSource(`${SSE_URL}/sse_task_${taskId}`);
    sources.current.set(taskId, source);

    let receivedBatches = 0;
    let createdRows = 0;
    let createdTickets = 0;
    let errors: GuestUploadRowError[] = [];

    const finish = () => {
      source.close();
      sources.current.delete(taskId);
      updateItem(
        taskId,
        finalize({ created_rows: createdRows, created_tickets: createdTickets, errors }),
      );
      onImported?.();
    };

    source.addEventListener("batch_processed", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as BatchEvent;

      receivedBatches += 1;
      createdRows += payload.created_rows;
      createdTickets += payload.created_tickets;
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
        finish();
      }
    });

    source.onerror = () => {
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
      if (!mounted.current) return;

      setItems((prev) =>
        prev.map((item) =>
          item.id === localId ? { ...item, id: created.task_id, summary: "En cola…" } : item,
        ),
      );
      watchTask(created.task_id);
    } catch (err) {
      if (!mounted.current) return;
      const message = err instanceof Error ? err.message : "No se pudo subir el archivo";
      setItems((prev) =>
        prev.map((item) =>
          item.id === localId
            ? { ...item, status: "error", progress: 100, summary: "No se pudo subir", errors: [message] }
            : item,
        ),
      );
    }
  }

  return { items, upload };
}