import React, { useEffect } from "react";
import { TbX } from "react-icons/tb";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "lg",
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeMap = {
    sm: "max-w-md",
    md: "max-w-4xl",
    lg: "max-w-6xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
      <div className="absolute inset-0 bg-foreground/50" onClick={onClose} />
      <div
        className={`relative bg-white border border-surface-muted w-full ${sizeMap[size]} mx-4 max-h-[90vh] overflow-y-auto rounded-xl`}
      >
        <div className="sticky top-0 bg-bg border-b border-surface-muted md:px-6 px-4 py-4 flex items-center justify-between z-50 bg-surface">
          <h2 className="text-sm font-semibold text-foreground truncate">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-foreground-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <TbX size={20} />
          </button>
        </div>
        <div className="md:px-6 px-4 pb-6 pt-3">{children}</div>
      </div>
    </div>
  );
}
