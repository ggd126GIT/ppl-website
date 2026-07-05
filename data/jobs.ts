export interface Job {
  id: string
  title: string
  mode: "Hybrid" | "Remote" | "On-site"
  posted: string
  closes?: string
  description: string
}

export const jobs: Job[] = [
  {
    id: "network-administrator",
    title: "Network Administrator",
    mode: "Hybrid",
    posted: "2026-06-22",
    closes: "2026-07-22",
    description:
      "Build, deploy, and administer current and new network infrastructure (including WAN, LAN, WLAN, and network services such as NLB), and maintain that infrastructure and its security solutions under operational conditions.",
  },
  {
    id: "dba-sql-server-administrator",
    title: "DBA — SQL Server Administrator",
    mode: "Hybrid",
    posted: "2026-06-25",
    closes: "2026-07-25",
    description:
      "Maintain SQL Server infrastructure under operational conditions, build and deploy current and future SQL Server platforms, and provide senior-level operational support for troubleshooting, incident and problem management, reporting, and communication.",
  },
  {
    id: "german-speakers-helpdesk",
    title: "German-Speakers Helpdesk",
    mode: "Hybrid",
    posted: "2026-06-29",
    closes: "2026-07-29",
    description:
      "Maintain a high degree of customer service for all support queries — logging, tracking, and resolving issues, escalating appropriately per defined processes, and updating documentation of calls received and resolutions provided.",
  },
  {
    id: "autosys-administrator",
    title: "AutoSys Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    closes: "2026-07-31",
    description:
      "Administer and support scheduling software: review, test, and deploy new software versions, proactively monitor platform performance for capacity planning, and follow up on and resolve platform incidents.",
  },
]
