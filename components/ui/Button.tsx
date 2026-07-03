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
  "inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors"

const variantClasses = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-white text-blue-600 border border-blue-600 hover:bg-blue-50",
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
