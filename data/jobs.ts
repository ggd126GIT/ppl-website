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
    posted: "2026-07-01",
    closes: "2026-07-31",
    description:
      "Maintain and administer current and new network infrastructure and security solutions, including WAN, LAN, and WLAN systems, under operational conditions.",
  },
  {
    id: "dba-sql-server-administrator",
    title: "DBA — SQL Server Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    closes: "2026-07-31",
    description:
      "Maintain SQL Server infrastructure and provide senior-level operational support for troubleshooting, incident response, problem management, and reporting.",
  },
]
