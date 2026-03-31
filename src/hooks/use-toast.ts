"use client";

import { useEffect, useState } from "react";
import { toast as sonnerToast } from "sonner";

export interface ToastProps {
    title?: React.ReactNode;
    description?: React.ReactNode;
    action?: React.ReactNode;
    variant?: "default" | "success" | "error" | "warning" | "info";
}

export type ToastActionElement = React.ReactElement;

interface Toast {
    id: string;
    title?: React.ReactNode;
    description?: React.ReactNode;
    action?: ToastActionElement;
    variant?: "default" | "success" | "error" | "warning" | "info";
}

export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    // This is a simple implementation that delegates to Sonner
    // In a more complex implementation, you might manage state here
    const toast = ({
        title,
        description,
        variant = "default",
        action,
    }: ToastProps) => {
        const toastFn =
            variant === "error"
                ? sonnerToast.error
                : variant === "success"
                  ? sonnerToast.success
                  : variant === "warning"
                    ? sonnerToast.warning
                    : sonnerToast;

        return toastFn(title, {
            description,
            action,
            duration: 4000,
        });
    };

    const dismiss = (toastId?: string) => {
        // Sonner handles dismissal automatically
        // If you need custom dismissal logic, you can implement it here
    };

    return {
        toasts,
        toast,
        dismiss,
    };
}
