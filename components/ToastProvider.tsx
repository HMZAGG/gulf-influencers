"use client";

import { Toaster } from "sonner";

export const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      richColors
      theme="dark"
      closeButton
      expand={false}
      visibleToasts={3}
    />
  );
};
