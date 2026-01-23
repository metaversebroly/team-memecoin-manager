"use client";

import React from "react";
import { Toast, ToastContainer } from "./toast";
import type { ToastData } from "@/hooks/useToast";

interface ToastProviderProps {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

export function ToastProvider({ toasts, onDismiss }: ToastProviderProps) {
  return (
    <ToastContainer>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={() => onDismiss(toast.id)}
        />
      ))}
    </ToastContainer>
  );
}
