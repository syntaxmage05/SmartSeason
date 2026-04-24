import { forwardRef } from "react";

const Select = forwardRef(
  ({ label, error, options, className = "", ...props }, ref) => {
    return (
      <div className={className}>
        {label && (
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            {label}
            {props.required && <span className="text-danger-500 ml-1">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={`block w-full rounded-xl border px-4 py-2.5 text-sm shadow-sm transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
          ${error ? "border-danger-300 focus:ring-danger-500 focus:border-danger-500" : "border-border-primary"}
        `}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1.5 text-sm text-danger-500">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";
export default Select;
