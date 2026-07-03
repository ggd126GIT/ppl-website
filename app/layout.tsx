import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: ".ppl Solutions, Inc.",
  description: "Power your business with .ppl",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
