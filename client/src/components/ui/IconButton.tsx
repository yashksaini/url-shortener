import React from "react";
import { Button } from "@/components/ui/Button";

type IconButtonProps = React.ComponentProps<typeof Button> & {
  Icon: React.ElementType;
  text: string;
};

export const IconButton = ({ Icon, text, ...props }: IconButtonProps) => {
  return (
    <Button {...props} className="flex justify-center items-center gap-2">
      <Icon />
      {text}
    </Button>
  );
};
