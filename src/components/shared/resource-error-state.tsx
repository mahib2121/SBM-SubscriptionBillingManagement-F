import { FileQuestion, ShieldAlert } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import {
  getErrorMessage,
  isFeatureUnavailableError,
  isForbiddenError,
  isNotFoundError,
} from "@/lib/api/api-error";

interface ResourceErrorStateProps {
  error: unknown;
  /** Singular, human-readable resource name, e.g. "Product". */
  resourceName: string;
  onRetry: () => void;
  className?: string;
}

/**
 * Distinguishes a missing record (polished not-found state), a permission
 * failure, an unimplemented backend feature and a transient loading failure.
 */
export function ResourceErrorState({
  error,
  resourceName,
  onRetry,
  className,
}: ResourceErrorStateProps) {
  const family = resourceName.toLowerCase();

  if (isFeatureUnavailableError(error)) {
    return (
      <ErrorState
        title={`${resourceName} unavailable`}
        message={getErrorMessage(error)}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  if (isNotFoundError(error)) {
    return (
      <EmptyState
        icon={<FileQuestion />}
        title={`${resourceName} not found`}
        description={`This ${family} may have been removed, or it belongs to another merchant workspace.`}
        className={className}
      />
    );
  }

  if (isForbiddenError(error)) {
    return (
      <EmptyState
        icon={<ShieldAlert />}
        title="Access denied"
        description={getErrorMessage(error)}
        className={className}
      />
    );
  }

  return (
    <ErrorState
      title={`${resourceName} unavailable`}
      message={getErrorMessage(error)}
      onRetry={onRetry}
      className={className}
    />
  );
}
