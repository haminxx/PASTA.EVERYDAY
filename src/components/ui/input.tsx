import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-[#d0d9ca] bg-white px-3 py-2 text-sm text-[#2d3328] placeholder:text-[#8a9484] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7a8f6a]",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };