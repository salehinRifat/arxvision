"use client";

type LoadingStateProps = {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses = {
  sm: { spinner: "h-7 w-7", text: "text-[12px]" },
  md: { spinner: "h-10 w-10", text: "text-[14px]" },
  lg: { spinner: "h-12 w-12", text: "text-[15px]" },
};

export function LoadingState({
  message = "Loading...",
  size = "md",
  className = "",
}: LoadingStateProps) {
  const { spinner, text } = sizeClasses[size];

  return (
    <div
      className={`flex flex-col items-center justify-center py-20 ${className}`}
    >
      <div
        className={`${spinner} animate-spin rounded-full border-2 border-hairline border-t-primary`}
      />
      <p className={`mt-4 ${text} text-ink-subtle`}>{message}</p>
    </div>
  );
}

export function LoadingSpinner({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { spinner } = sizeClasses[size];

  return (
    <div
      className={`${spinner} animate-spin rounded-full border-2 border-hairline border-t-primary ${className}`}
    />
  );
}

function skeletonLineWidth(i: number): string {
  const t = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
  return `${(60 + t * 40).toFixed(2)}%`;
}

export function TextSkeleton({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded-[4px] bg-surface-2"
          style={{ width: skeletonLineWidth(i) }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`linear-panel p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="h-5 w-24 animate-pulse rounded-full bg-surface-2" />
        <div className="h-4 w-20 animate-pulse rounded-[4px] bg-surface-2" />
      </div>
      <div className="mt-5 h-6 w-4/5 animate-pulse rounded-[4px] bg-surface-2" />
      <div className="mt-3 space-y-2.5">
        <div className="h-4 w-full animate-pulse rounded-[4px] bg-surface-2" />
        <div className="h-4 w-3/4 animate-pulse rounded-[4px] bg-surface-2" />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
        <div className="h-3.5 w-20 animate-pulse rounded-[4px] bg-surface-2" />
        <div className="h-3.5 w-12 animate-pulse rounded-[4px] bg-surface-2" />
      </div>
    </div>
  );
}
