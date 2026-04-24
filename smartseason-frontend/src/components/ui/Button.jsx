// src/components/ui/Button.jsx
import { forwardRef } from "react";

const Button = forwardRef(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary:
        "bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500 shadow-sm hover:shadow-md active:scale-[0.98]",
      secondary:
        "bg-white text-text-primary border border-border-primary hover:bg-surface-tertiary focus:ring-brand-500 shadow-sm hover:shadow-md active:scale-[0.98]",
      danger:
        "bg-danger-500 text-white hover:bg-danger-700 focus:ring-danger-500 shadow-sm hover:shadow-md active:scale-[0.98]",
      ghost:
        "text-text-secondary hover:text-text-primary hover:bg-surface-tertiary focus:ring-brand-500",
      success:
        "bg-success-500 text-white hover:bg-success-700 focus:ring-success-500 shadow-sm hover:shadow-md active:scale-[0.98]",
    };

    const sizes = {
      sm: "px-3.5 py-2 text-sm gap-1.5",
      md: "px-5 py-2.5 text-sm gap-2",
      lg: "px-6 py-3 text-base gap-2.5",
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
export default Button;
