import Image from "next/image"
import type { TeamMember } from "@/data/team"

export interface LeadershipCardProps {
  member: TeamMember
}

export function LeadershipCard({ member }: LeadershipCardProps) {
  return (
    <div className="text-center">
      <Image
        src={member.photo}
        alt={member.name}
        width={160}
        height={160}
        className="mx-auto rounded-full object-cover"
      />
      <p className="mt-4 font-semibold text-gray-900">{member.name}</p>
      <p className="text-sm text-gray-600">{member.role}</p>
    </div>
  )
}
