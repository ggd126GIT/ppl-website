import type { Job } from "@/data/jobs"

export interface JobCardProps {
  job: Job
}

export function JobCard({ job }: JobCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
          {job.mode}
        </span>
      </div>
      <p className="mt-2 text-sm text-gray-500">Posted: {job.posted}</p>
      {job.closes && <p className="text-sm text-gray-500">Closes: {job.closes}</p>}
      <p className="mt-4 text-gray-600">{job.description}</p>
      <a href="#apply-form" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700">
        Apply
      </a>
    </div>
  )
}
