export default function Badge({
  children,
  variant = "default",
  className = "",
}) {
  const variants = {
    default: "bg-surface-tertiary text-text-secondary",
    success: "bg-success-50 text-success-700 ring-success-500/20",
    warning: "bg-warning-50 text-warning-700 ring-warning-500/20",
    danger: "bg-danger-50 text-danger-700 ring-danger-500/20",
    info: "bg-info-50 text-info-700 ring-info-500/20",
    brand: "bg-brand-50 text-brand-700 ring-brand-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
