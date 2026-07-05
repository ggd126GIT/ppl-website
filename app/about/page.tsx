import { Hero } from "@/components/sections/Hero"
import { MissionVision } from "@/components/sections/MissionVision"
import { LeadershipCard } from "@/components/sections/LeadershipCard"
import { team } from "@/data/team"

export default function AboutPage() {
  return (
    <main>
      <Hero
        title="Outstanding solutions delivered by amazing PEOPLE"
        subtitle="Meet the leadership team behind .ppl Solutions, Inc."
        backgroundImage="/images/hero/about.png"
        highlight="PEOPLE"
      />
      <MissionVision />
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Leadership</h2>
          <div className="mt-10 grid gap-10 sm:grid-cols-3 lg:grid-cols-5">
            {team.map((member) => (
              <LeadershipCard key={member.name} member={member} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
