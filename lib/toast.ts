import { toast } from "sonner";

export const showSuccess = (message: string) => {
  toast.success(message, {
    duration: 3000,
  });
};

export const showError = (message: string) => {
  toast.error(message, {
    duration: 4000,
  });
};

export const showInfo = (message: string) => {
  toast.info(message, {
    duration: 3000,
  });
};

export const showLoading = (message: string) => {
  return toast.loading(message);
};

export const updateToast = (toastId: string, message: string, type: "success" | "error") => {
  if (type === "success") {
    toast.success(message, {
      id: toastId,
      duration: 3000,
    });
  } else {
    toast.error(message, {
      id: toastId,
      duration: 4000,
    });
  }
};
