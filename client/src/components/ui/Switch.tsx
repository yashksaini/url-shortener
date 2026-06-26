interface SwitchProps {
  checked: boolean;
  onChange: (val: boolean) => void;
  trueLabel?: string;
  falseLabel?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  trueLabel,
  falseLabel,
  className,
}: SwitchProps) {
  return (
    <div className={`flex items-center gap-2 ${className || ""}`}>
      {/* Switch Track */}
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-7 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
          ${checked ? "bg-primary" : "bg-surface-muted"}`}
      >
        {/* Knob */}
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out 
            ${checked ? "translate-x-2" : "translate-x-0"}`}
        />
      </button>

      {/* Dynamic Label */}
      {(trueLabel || falseLabel) && (
        <span
          className="text-xs text-muted hover:text-text cursor-pointer select-none"
          onClick={() => onChange(!checked)}
        >
          {checked ? trueLabel : falseLabel}
        </span>
      )}
    </div>
  );
}
