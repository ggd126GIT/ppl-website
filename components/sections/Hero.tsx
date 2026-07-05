import Image from "next/image"
import { Button } from "@/components/ui/Button"

export interface HeroProps {
  eyebrow?: string
  title: string
  subtitle: string
  ctaLabel?: string
  ctaHref?: string
  backgroundImage?: string
  highlight?: string
}

export function Hero({
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  backgroundImage,
  highlight,
}: HeroProps) {
  if (backgroundImage) {
    const index = highlight ? title.indexOf(highlight) : -1
    const before = index >= 0 ? title.slice(0, index) : title
    const after = index >= 0 ? title.slice(index + (highlight?.length ?? 0)) : ""

    return (
      <section className="relative overflow-hidden border-b-4 border-brand-purple py-28 text-center text-white">
        <Image src={backgroundImage} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative mx-auto max-w-4xl px-6">
          {eyebrow && (
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-gold">{eyebrow}</p>
          )}
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">
            {before}
            {index >= 0 && <span className="text-brand-gold">{highlight}</span>}
            {after}
          </h1>
          <p className="mt-6 text-lg">{subtitle}</p>
          {ctaLabel && ctaHref && (
            <div className="mt-8">
              <Button href={ctaHref}>{ctaLabel}</Button>
            </div>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-purple">{eyebrow}</p>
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
