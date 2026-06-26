import { useEffect, useState } from "react";

const ShrinkingBar = ({ duration }: { duration: number }) => {
  const [shrink, setShrink] = useState(false);

  useEffect(() => {
    // Ensures browser paints initial state before shrinking
    requestAnimationFrame(() => {
      setShrink(true);
    });
  }, []);

  return (
    <div
      className="absolute bottom-0 left-0 h-1 bg-accent transition-all"
      style={{
        transitionDuration: `${duration * 1000}ms`,
        width: shrink ? "0%" : "100%",
      }}
    />
  );
};

export default ShrinkingBar;
