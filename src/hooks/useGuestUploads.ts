"use client";

import { useEffect, useRef, useState } from "react";
import { getGuestUploadStatus, uploadGuests, type GuestUploadStatus } from "@/lib/api";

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

const POLL_INTERVAL = 2000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeLocalId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function finalize(result: GuestUploadStatus): Partial<GuestUploadItem> {
  const errors = result.errors.map((error) => `Fila ${error.row}: ${error.reason}`);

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

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function pollTask(taskId: string) {
    while (mounted.current) {
      try {
        const result = await getGuestUploadStatus(taskId);
        if (!mounted.current) return;

        if (result.status === "COMPLETED") {
          setItems((prev) =>
            prev.map((item) =>
              item.id === taskId ? { ...item, ...finalize(result) } : item,
            ),
          );
          onImported?.();
          return;
        }

        const progress =
          result.total_batches > 0
            ? Math.min(99, Math.round((result.completed_batches / result.total_batches) * 100))
            : 0;
        const summary =
          result.status === "PENDING"
            ? "En cola…"
            : `${result.created_rows} ${result.created_rows === 1 ? "invitado cargado" : "invitados cargados"}`;

        setItems((prev) =>
          prev.map((item) =>
            item.id === taskId
              ? { ...item, progress, created: result.created_rows, summary }
              : item,
          ),
        );

        await sleep(POLL_INTERVAL);
      } catch (err) {
        if (!mounted.current) return;
        const message = err instanceof Error ? err.message : "No se pudo consultar el estado";
        setItems((prev) =>
          prev.map((item) =>
            item.id === taskId
              ? {
                  ...item,
                  status: "error",
                  progress: 100,
                  summary: "Error al procesar",
                  errors: [message],
                }
              : item,
          ),
        );
        return;
      }
    }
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
          item.id === localId
            ? { ...item, id: created.task_id, summary: "En cola…" }
            : item,
        ),
      );
      void pollTask(created.task_id);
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
