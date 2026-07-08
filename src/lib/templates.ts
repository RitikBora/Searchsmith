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
  {
    label: "Backend Engineer",
    rawText: "Backend Engineer AND (Node.js OR REST API)",
    pickedConcepts: ["backend-engineer", "nodejs", "rest-api"],
  },
  {
    label: "Data Scientist / ML",
    rawText: "Data Scientist OR Machine Learning Engineer",
    pickedConcepts: ["data-scientist", "machine-learning-engineer"],
  },
  {
    label: "Cloud & DevOps",
    rawText: "Cloud Engineer AND (AWS OR Kubernetes)",
    pickedConcepts: ["cloud-engineer", "aws", "kubernetes"],
  },
  {
    label: "Mobile Developer",
    rawText: "Mobile Developer AND (iOS Developer OR Android Developer)",
    pickedConcepts: ["mobile-developer", "ios-developer", "android-developer"],
  },
  {
    label: "UX / UI Designer",
    rawText: "UX Designer OR UI Designer",
    pickedConcepts: ["ux-designer", "ui-designer"],
  },
  {
    label: "Security Engineer",
    rawText: "Security Engineer AND AWS",
    pickedConcepts: ["security-engineer", "aws"],
  },
  {
    label: "Product Manager",
    rawText: "Product Manager NOT Intern",
    pickedConcepts: ["product-manager"],
  },
  {
    label: "Remote — India",
    rawText: "(Software Engineer OR Backend Engineer) AND Remote AND (Bangalore OR Gurgaon)",
    pickedConcepts: ["software-engineer", "backend-engineer", "remote", "bangalore", "gurgaon"],
  },
];
