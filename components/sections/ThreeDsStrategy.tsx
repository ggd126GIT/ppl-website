import { SectionHeader } from "@/components/ui/SectionHeader"

const phases = [
  {
    title: "Discover",
    description:
      "A thorough process of evaluating your business operations, identifying and providing solutions to your key issues, and establishing roadmaps based on set objectives.",
  },
  {
    title: "Design",
    description:
      "A customized solutions model is created and subjected to testing and simulations to manage risks and standardize processes prior to roll out.",
  },
  {
    title: "Deliver",
    description:
      "Implementation with an efficient system of monitoring, control, and organized feedback mechanisms to ensure service level compliance.",
  },
]

export function ThreeDsStrategy() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          eyebrow="Our Strategy"
          title="The 3Ds Framework"
          subtitle="Our 3Ds framework creates tailored solutions to realize the full potential of your business."
        />
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {phases.map((phase) => (
            <div key={phase.title} className="rounded-lg border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900">{phase.title}</h3>
              <p className="mt-2 text-gray-600">{phase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
