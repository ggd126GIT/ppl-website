import Link from "next/link"
import { classNames } from "@/lib/format"

export interface ButtonProps {
  children: React.ReactNode
  variant?: "primary" | "secondary"
  type?: "button" | "submit"
  onClick?: () => void
  href?: string
  disabled?: boolean
}

const baseClasses =
  "inline-flex items-center justify-center rounded px-6 py-3 text-sm font-medium uppercase tracking-wide transition-opacity hover:opacity-90"

const variantClasses = {
  primary: "bg-brand-gradient text-white",
  secondary: "bg-white text-brand-purple border border-brand-purple",
}

export function Button({
  children,
  variant = "primary",
  type = "button",
  onClick,
  href,
  disabled,
}: ButtonProps) {
  const className = classNames(baseClasses, variantClasses[variant])

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={className}>
      {children}
    </button>
  )
}
