import { Hero } from "@/components/sections/Hero"
import { ThreeDsStrategy } from "@/components/sections/ThreeDsStrategy"
import { ThreeEsAdvantage } from "@/components/sections/ThreeEsAdvantage"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"

export default function Home() {
  return (
    <main>
      <Hero
        title="Power your business with .ppl"
        subtitle="Your achievement is proof of our dedication to every client's success."
        ctaLabel="Request a Consultation"
        ctaHref="#discovery-form"
        backgroundImage="/images/hero/home.png"
        highlight=".ppl"
      />
      <ThreeDsStrategy />
      <ThreeEsAdvantage />
      <section id="discovery-form" className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <DiscoveryForm />
        </div>
      </section>
    </main>
  )
}
