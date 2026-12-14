
import React from "react";
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToast } from "../context/ToastContext";
import "./ToastContainer.css";

const toastConfig = {
  success: {
    icon: CheckCircle,
    title: "Success"
  },
  error: {
    icon: AlertCircle,
    title: "Error"
  },
  warning: {
    icon: AlertTriangle,
    title: "Warning"
  },
  info: {
    icon: Info,
    title: "Information"
  }
};

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      className="toast-container"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const config = toastConfig[toast.type];
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            className={`toast toast-${toast.type}`}
            role={toast.type === "error" ? "alert" : "status"}
          >
            <div className="toast-icon">
              <Icon size={22} />
            </div>

            <div className="toast-content">
              <strong>{config.title}</strong>
              <p>{toast.message}</p>
            </div>

            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => removeToast(toast.id)}
            >
              <X size={17} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;
