"use client";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const button = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-center font-bold leading-tight transition-[transform,box-shadow,background-color] duration-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "border-2 border-black bg-yellow text-black shadow-hard hover:bg-yellow-dark active:translate-x-1 active:translate-y-1 active:shadow-none",
        secondary: "border-2 border-black bg-surface text-black hover:bg-black/5 active:scale-[0.98]",
        ghost: "text-black underline decoration-2 underline-offset-4 hover:bg-black/5 active:scale-[0.98]",
        danger: "border-2 border-black bg-red-text text-white hover:bg-red active:scale-[0.98]",
      },
      size: { md: "", lg: "min-h-14 px-6 text-lg", icon: "size-12 p-0" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = React.ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean };

export function Button({ variant, size, asChild, className, type, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp type={asChild ? undefined : (type ?? "button")} className={cn(button({ variant, size }), className)} {...props} />;
}
