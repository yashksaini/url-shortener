import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selectedLabel = options.find((opt) => opt.value === value)?.label;
  // sort options by label
  const sortedOptions = [...options].sort((a, b) =>
    a.label.localeCompare(b.label)
  );
  return (
    <div ref={ref} className={`relative w-full  ${className}`}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-lg border border-text/20 bg-bg px-4 py-2 text-sm text-text shadow-sm shadow-text/10 focus:border-text/20 focus:outline-none focus:ring-2 focus:ring-light/50 cursor-pointer"
      >
        <span className="whitespace-nowrap mr-2">
          {selectedLabel
            ? selectedLabel.length > 30
              ? selectedLabel.slice(0, 30) + "..."
              : selectedLabel
            : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown menu */}
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-text/20 bg-bg shadow-sm shadow-text/10 ">
          <ul
            className="max-h-50 overflow-auto py-1 text-sm px-1 space-y-1 "
            style={{ scrollbarWidth: "thin" }}
          >
            {sortedOptions.map((opt) => (
              <li
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`cursor-pointer rounded-md px-4 py-1.5  hover:bg-light ${
                  opt.value === value
                    ? "bg-light font-medium text-text"
                    : "text-muted"
                }`}
              >
                {opt.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
