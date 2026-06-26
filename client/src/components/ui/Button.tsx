import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "chip" | "danger2";
  size?: "xs" | "sm" | "md" | "lg" | "sq";
}

export function Button({
  variant = "primary",
  size = "sm",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "font-medium transition-colors hover:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-surface-muted hover:opacity-80";

  const variantStyles = {
    primary: "bg-primary text-white ",
    secondary: "bg-surface border border-surface-muted text-foreground ",
    danger: "bg-rose-600 text-white",
    chip: "bg-transparent border border-surface-muted text-foreground-muted hover:text-foreground",
    danger2: "bg-transparent border border-surface-muted text-rose-500 ",
  };

  const sizeStyles = {
    xs: "px-4 py-1.5 text-xs rounded-md",
    sm: "px-4 py-2 text-sm rounded-md",
    md: "px-5 py-2.5 text-base rounded-lg",
    lg: "px-6 py-3.5 text-lg rounded-xl",
    sq: "px-1.5 py-1.5 text-sm rounded-md",
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
