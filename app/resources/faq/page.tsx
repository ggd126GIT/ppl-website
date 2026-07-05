import { Hero } from "@/components/sections/Hero"
import { FaqAccordion } from "@/components/sections/FaqAccordion"
import { faq } from "@/data/faq"

export default function FaqPage() {
  return (
    <main>
      <Hero
        title="Frequently Asked Questions"
        subtitle="Answers to common questions about outsourcing with .ppl Solutions."
        backgroundImage="/images/hero/faq.png"
        highlight="Questions"
      />
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <FaqAccordion items={faq} />
        </div>
      </section>
    </main>
  )
}
