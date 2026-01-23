"use client";

import React, { useState, useCallback } from "react";
import { ToastProvider as ToastProviderComponent } from "@/components/ui/toast-provider";

export interface ToastData {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "success" | "error";
  duration?: number;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const toast = useCallback(
    (data: Omit<ToastData, "id">) => {
      const id = Math.random().toString(36).substring(7);
      const newToast: ToastData = { ...data, id };

      setToasts((prev) => [...prev, newToast]);

      // Auto-remove after duration (default 5 seconds)
      const duration = data.duration || 5000;
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);

      return id;
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const ToastProvider = () => {
    return React.createElement(ToastProviderComponent, {
      toasts,
      onDismiss: dismiss,
    });
  };

  return {
    toast,
    dismiss,
    ToastProvider,
  };
}
