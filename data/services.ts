export interface Service {
  id: string
  title: string
  description: string
  icon: string
}

export const services: Service[] = [
  {
    id: "sales-lead-generation",
    title: "Sales and Lead Generation",
    description:
      "Build a qualified pipeline with outbound and inbound campaigns run by trained sales specialists who represent your brand.",
    icon: "/images/icons/sales-lead-generation.svg",
  },
  {
    id: "customer-support",
    title: "Customer Support",
    description:
      "Round-the-clock, multi-channel customer care that keeps your customers happy and your brand reputation strong.",
    icon: "/images/icons/customer-support.svg",
  },
  {
    id: "technical-support",
    title: "Technical Support",
    description:
      "Tiered technical helpdesk support, from first-line troubleshooting to escalation, handled by trained technical specialists.",
    icon: "/images/icons/technical-support.svg",
  },
  {
    id: "back-office-support",
    title: "Back-Office Support",
    description:
      "Data processing, administrative, and operational support that keeps your business running efficiently behind the scenes.",
    icon: "/images/icons/back-office-support.svg",
  },
]
