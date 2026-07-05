export interface TeamMember {
  name: string
  role: string
  photo: string
}

export const team: TeamMember[] = [
  { name: "Joey Lianko", role: "Chief Operating Officer / Co-founder", photo: "/images/team/joey-lianko.png" },
  { name: "Tina Loneza", role: "Chief People Officer / Co-founder", photo: "/images/team/tina-loneza.png" },
  {
    name: "Roschelle Del Rosario",
    role: "Head of Workforce Management and Business Intelligence",
    photo: "/images/team/roschelle-del-rosario.png",
  },
  { name: "Rafael Dayalo", role: "Head of Technology", photo: "/images/team/rafael-dayalo.png" },
  { name: "Karen Clarissa Porras", role: "Project Manager", photo: "/images/team/karen-clarissa-porras.png" },
]
