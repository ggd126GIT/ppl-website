import { Hero } from "@/components/sections/Hero"
import { JobCard } from "@/components/sections/JobCard"
import { ApplyForm } from "@/components/sections/ApplyForm"
import { jobs } from "@/data/jobs"

export default function CareersPage() {
  return (
    <main>
      <Hero
        title="Careers at .ppl Solutions"
        subtitle="Join a hybrid work set up built around your growth."
        backgroundImage="/images/hero/careers.png"
        highlight=".ppl"
      />
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="grid gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>
      <section id="apply-form" className="bg-gray-50 py-16">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Apply Now</h2>
          <div className="mt-8">
            <ApplyForm jobs={jobs} />
          </div>
        </div>
      </section>
    </main>
  )
}
