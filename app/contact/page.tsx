import { Hero } from "@/components/sections/Hero"
import { ContactForm } from "@/components/sections/ContactForm"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"

export default function ContactPage() {
  return (
    <main>
      <Hero
        title="Get in Touch"
        subtitle="Have a question or ready to get started? Reach out to our team."
        backgroundImage="/images/hero/contact.png"
        highlight="Touch"
      />
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <ContactForm />
        </div>
      </section>
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Request a Consultation</h2>
          <div className="mt-8">
            <DiscoveryForm />
          </div>
        </div>
      </section>
    </main>
  )
}
