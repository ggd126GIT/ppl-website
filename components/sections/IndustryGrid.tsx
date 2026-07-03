import Image from "next/image"
import type { Industry } from "@/data/industries"

export interface IndustryGridProps {
  industries: Industry[]
}

export function IndustryGrid({ industries }: IndustryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
      {industries.map((industry) => (
        <div key={industry.id} className="flex flex-col items-center gap-3 rounded-lg border border-gray-200 p-6 text-center">
          <Image src={industry.icon} alt="" width={40} height={40} />
          <span className="text-sm font-medium text-gray-900">{industry.name}</span>
        </div>
      ))}
    </div>
  )
}
