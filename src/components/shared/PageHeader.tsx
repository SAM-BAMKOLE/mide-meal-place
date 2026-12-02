import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** Smaller heading for dashboards and admin screens. */
  compact?: boolean;
  className?: string;
}

export function PageHeader({ title, description, action, compact, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        compact ? "mb-8" : "mb-10",
        className,
      )}
    >
      <div>
        <h1
          className={cn(
            "font-semibold tracking-tight",
            compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
          )}
        >
          {title}
        </h1>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  );
}
