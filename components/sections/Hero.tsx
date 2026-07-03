import { Button } from "@/components/ui/Button"

export interface HeroProps {
  eyebrow?: string
  title: string
  subtitle: string
  ctaLabel?: string
  ctaHref?: string
}

export function Hero({ eyebrow, title, subtitle, ctaLabel, ctaHref }: HeroProps) {
  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">{eyebrow}</p>
        )}
        <h1 className="mt-2 text-4xl font-bold text-gray-900 sm:text-5xl">{title}</h1>
        <p className="mt-6 text-lg text-gray-600">{subtitle}</p>
        {ctaLabel && ctaHref && (
          <div className="mt-8">
            <Button href={ctaHref}>{ctaLabel}</Button>
          </div>
        )}
      </div>
    </section>
  )
}
