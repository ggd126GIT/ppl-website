const coreValues = [
  { title: "Respect", description: "Valuing people and their ideas in every interaction." },
  { title: "Collaboration", description: "Working together across teams to reach shared goals." },
  { title: "Innovation", description: "Encouraging fresh thinking that improves how we work." },
  { title: "Customer Focus", description: "Putting client outcomes at the center of every decision." },
  { title: "Excellence", description: "Holding ourselves to a high standard in everything we deliver." },
  { title: "Agility", description: "Adapting quickly as client needs and markets change." },
  { title: "Integrity", description: "Leading by example and doing what's right, even when no one is watching." },
]

export function MissionVision() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mission</h2>
            <p className="mt-3 text-gray-600">
              We are committed to helping our clients achieve their business goals by harnessing the power
              of human connections — collaborating with our professionals to deliver excellent results.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Vision</h2>
            <p className="mt-3 text-gray-600">
              To be the partner of choice for clients looking for market-leading solutions and employees
              seeking to develop their careers.
            </p>
          </div>
        </div>
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900">Core Values</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {coreValues.map((value) => (
              <div key={value.title}>
                <h3 className="font-semibold text-gray-900">{value.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
