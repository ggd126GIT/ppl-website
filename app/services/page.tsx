import { Hero } from "@/components/sections/Hero"
import { ServiceCard } from "@/components/sections/ServiceCard"
import { IndustryGrid } from "@/components/sections/IndustryGrid"
import { ThreeDsStrategy } from "@/components/sections/ThreeDsStrategy"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"
import { services } from "@/data/services"
import { industries } from "@/data/industries"

export default function ServicesPage() {
  return (
    <main>
      <Hero
        title="Our Services"
        subtitle="Outsourcing solutions tailored to your business."
        backgroundImage="/images/hero/services.png"
        highlight="Services"
      />
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Industries We Serve</h2>
          <div className="mt-10">
            <IndustryGrid industries={industries} />
          </div>
        </div>
      </section>
      <ThreeDsStrategy />
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <DiscoveryForm />
        </div>
      </section>
    </main>
  )
}
