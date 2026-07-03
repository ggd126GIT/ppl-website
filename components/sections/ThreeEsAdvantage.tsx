import { SectionHeader } from "@/components/ui/SectionHeader"

const advantages = [
  {
    title: "Economical",
    description: "Outsourcing improves your business performance through marked savings and efficient talent management.",
  },
  {
    title: "Efficient & Effective",
    description: "Business process improvement is among the key benefits of outsourcing, through workflow optimization.",
  },
  {
    title: "Evolving & Elevating",
    description:
      "Growth is also driven by business process re-engineering, identifying improvement opportunities in quality, service, speed, and output.",
  },
]

export function ThreeEsAdvantage() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader eyebrow="Why Outsource" title="The 3E's Advantage" />
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {advantages.map((advantage) => (
            <div key={advantage.title} className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900">{advantage.title}</h3>
              <p className="mt-2 text-gray-600">{advantage.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
