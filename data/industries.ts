export interface Industry {
  id: string
  name: string
  icon: string
}

export const industries: Industry[] = [
  { id: "banking-financial", name: "Banking & Financial", icon: "/images/icons/banking-financial.svg" },
  {
    id: "communications-media-entertainment",
    name: "Communications, Media & Entertainment",
    icon: "/images/icons/communications-media-entertainment.svg",
  },
  { id: "healthcare", name: "Healthcare", icon: "/images/icons/healthcare.svg" },
  { id: "mortgage", name: "Mortgage", icon: "/images/icons/mortgage.svg" },
  { id: "retail-ecommerce", name: "Retail & eCommerce", icon: "/images/icons/retail-ecommerce.svg" },
  {
    id: "software-technology",
    name: "Software & Technology",
    icon: "/images/icons/software-technology.svg",
  },
]
