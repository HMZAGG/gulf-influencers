import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState = ({
  title = "Error",
  message,
  onRetry,
}: ErrorStateProps) => (
  <div className="bg-red-900/20 border border-red-900 rounded-lg p-6 text-red-200">
    <div className="flex items-center gap-3 mb-2">
      <AlertCircle className="h-5 w-5" />
      <h3 className="font-semibold">{title}</h3>
    </div>
    <p className="text-sm mb-4">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="text-sm px-3 py-1 bg-red-900 hover:bg-red-800 rounded transition-colors"
      >
        Retry
      </button>
    )}
  </div>
);

export const EmptyState = ({
  title = "No Data",
  message,
}: {
  title?: string;
  message: string;
}) => (
  <div className="text-center py-12">
    <h3 className="text-lg font-semibold text-zinc-400 mb-2">{title}</h3>
    <p className="text-zinc-500">{message}</p>
  </div>
);
