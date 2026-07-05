import { SectionHeader } from "@/components/ui/SectionHeader"

const phases = [
  {
    title: "Discover",
    description:
      "A thorough process of evaluating your business operations, identifying and providing solutions to your key issues, and establishing roadmaps based on set objectives.",
    color: "bg-brand-purple/10 text-brand-purple",
    icon: (
      <path
        d="M10 4a6 6 0 104.47 10.03l4.25 4.25a1 1 0 001.41-1.41l-4.25-4.25A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8zm-1 2v1H8v1.5h1V12h1.5v-1.5H12V9h-1.5V8H9z"
        fill="currentColor"
      />
    ),
  },
  {
    title: "Design",
    description:
      "A customized solutions model is created and subjected to testing and simulations to manage risks and standardize processes prior to roll out.",
    color: "bg-brand-orange/10 text-brand-orange",
    icon: (
      <path
        d="M19.2 3.6c.9-.9 2.3-.9 3.2 0 .9.9.9 2.3 0 3.2l-1.6 1.6-3.2-3.2 1.6-1.6zM16.2 6.6l3.2 3.2-8.6 8.6c-.5.5-1.1.8-1.8.9l-3.2.6.6-3.2c.1-.7.4-1.3.9-1.8l8.9-8.3zM4 20h8v1.5H4z"
        fill="currentColor"
      />
    ),
  },
  {
    title: "Deliver",
    description:
      "Implementation with an efficient system of monitoring, control, and organized feedback mechanisms to ensure service level compliance.",
    color: "bg-brand-purpleLight/10 text-brand-purpleLight",
    icon: (
      <path
        d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 14.5l-4-4 1.4-1.4 2.6 2.6 6.1-6.1 1.4 1.4-7.5 7.5z"
        fill="currentColor"
      />
    ),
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
            <div key={phase.title} className="rounded-lg border border-gray-200 p-6 text-center">
              <span
                role="img"
                aria-label={`${phase.title} icon`}
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${phase.color}`}
              >
                <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                  {phase.icon}
                </svg>
              </span>
              <h3 className="mt-4 text-xl font-bold text-gray-900">{phase.title}</h3>
              <p className="mt-2 text-gray-600">{phase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
