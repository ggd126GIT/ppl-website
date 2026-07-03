import Image from "next/image"
import type { Service } from "@/data/services"

export interface ServiceCardProps {
  service: Service
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <Image src={service.icon} alt={service.title} width={48} height={48} />
      <h3 className="mt-4 text-xl font-bold text-gray-900">{service.title}</h3>
      <p className="mt-2 text-gray-600">{service.description}</p>
    </div>
  )
}
