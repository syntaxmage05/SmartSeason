export default function Card({
  children,
  className = "",
  padding = true,
  hover = false,
}) {
  return (
    <div
      className={`bg-surface-primary rounded-2xl border border-border-primary shadow-card ${
        hover
          ? "hover:shadow-card-hover hover:border-brand-200 transition-all duration-300"
          : ""
      } ${padding ? "p-6" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
