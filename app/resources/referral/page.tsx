import { Hero } from "@/components/sections/Hero"

const steps = [
  {
    title: "Register",
    description: "Complete a registration form to qualify as an independent referral partner.",
  },
  {
    title: "Refer",
    description: "Introduce new companies to .ppl Solutions, Inc. after they sign an agreement with us.",
  },
  {
    title: "Reap Your Rewards",
    description: "Earn incentives based on the active number of referred staff employed, paid monthly.",
  },
]

export default function ReferralPage() {
  return (
    <main>
      <Hero
        eyebrow="Referral Partner Program"
        title="Come and grow with us!"
        subtitle="Earn rewards by referring new clients to .ppl Solutions."
        backgroundImage="/images/hero/referral.png"
        highlight="grow"
      />
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-2xl font-bold text-gray-900">How It Works</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {steps.map((step) => (
              <div key={step.title} className="rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Eligibility</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-600">
            <li>Referred companies must sign a contract with at least one full-time employee.</li>
            <li>Only new customers with no existing engagement with .ppl Solutions, Inc. qualify.</li>
            <li>Short-term or project-based hires do not generate incentives.</li>
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Rewards</h2>
          <p className="mt-4 text-gray-600">
            The referral incentive is paid monthly, based on the active number of staff employed, for up to
            12 months following the referral agreement. Referral validation occurs within 24-48 hours via email.
          </p>
        </div>
      </section>
    </main>
  )
}
