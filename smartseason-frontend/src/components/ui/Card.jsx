export default function Card({
  children,
  className = "",
  padding = true,
  hover = false,
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 shadow-sm ${hover ? "hover:shadow-md transition-shadow duration-200" : ""} ${padding ? "p-6" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
