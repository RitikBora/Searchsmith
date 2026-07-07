export interface Template {
  label: string;
  rawText: string;
  pickedConcepts: string[];
}

export const TEMPLATES: Template[] = [
  {
    label: "Senior React Dev",
    rawText: "Software Engineer AND React AND Senior",
    pickedConcepts: ["software-engineer", "react"],
  },
  {
    label: "DevOps / SRE",
    rawText: "DevOps Engineer OR Site Reliability Engineer",
    pickedConcepts: ["devops-engineer", "site-reliability-engineer"],
  },
  {
    label: "Full-stack",
    rawText: "Full Stack Engineer AND (React OR Node.js)",
    pickedConcepts: ["fullstack-engineer", "react", "nodejs"],
  },
];
