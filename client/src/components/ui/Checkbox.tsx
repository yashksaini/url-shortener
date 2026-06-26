import { Check } from "lucide-react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled = false,
  className = "",
}: CheckboxProps) {
  return (
    <label
      className={`flex items-center gap-2 cursor-pointer select-none w-full h-full ${
        disabled ? "opacity-60 cursor-not-allowed" : ""
      } ${className}`}
      onClick={() => !disabled && onChange(!checked)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled)
          onChange(!checked);
      }}
    >
      {/* Checkbox box */}
      <div
        role="checkbox"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) {
            onChange(!checked);
          }
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if ((e.key === "Enter" || e.key === " ") && !disabled)
            onChange(!checked);
        }}
        className={`w-4 h-4 flex items-center justify-center border rounded-md transition-colors
          ${
            checked
              ? "bg-accent border-accent text-white"
              : "border-text/40 bg-white"
          }
          ${disabled ? "bg-muted/30" : "hover:border-primary/60"}
        `}
      >
        {checked && <Check size={12} strokeWidth={3} />}
      </div>

      {/* Label text */}
      {label && <span className="text-xs md:text-sm text-text">{label}</span>}
    </label>
  );
}
