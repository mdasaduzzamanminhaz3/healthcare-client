import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";
const variants = cva(
  "inline-flex select-none items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-[transform,background-color,box-shadow] duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50",
  { variants: {
      variant: {
        primary: "bg-blue-700 text-white shadow-[0_10px_24px_-10px_rgba(29,78,216,.65)] hover:bg-blue-800 hover:shadow-[0_14px_28px_-10px_rgba(29,78,216,.7)]",
        accent: "bg-orange-500 text-white shadow-[0_10px_24px_-10px_rgba(249,115,22,.7)] hover:bg-orange-600",
        outline: "border border-slate-300 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800",
        ghost: "text-slate-700 hover:bg-blue-50 hover:text-blue-800",
        danger: "bg-red-600 text-white hover:bg-red-700",
        soft: "bg-blue-50 text-blue-800 hover:bg-blue-100",
        white: "bg-white text-blue-900 shadow-[0_10px_24px_-12px_rgba(0,0,0,.45)] hover:bg-blue-50",
      },
      size: { sm: "h-9 px-3.5 text-[13px]", md: "h-11 px-5", lg: "h-12 px-7 text-[15px]" },
    }, defaultVariants: { variant: "primary", size: "md" } });
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> {}
export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(variants({ variant, size }), className)} {...props} />;
}
