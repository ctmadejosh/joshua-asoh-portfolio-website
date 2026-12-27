/**
 * The resume as data, for the HTML page at /resume. It mirrors
 * resume/resume.html (the source of the PDF): when one changes, change the
 * other. The phone number is left off the web page on purpose; it stays in
 * the PDF.
 */
export type ResumeEntry = {
  title: string;
  org: string;
  place?: string;
  dates?: string;
  /** Short tech list for projects. */
  stack?: string;
  bullets: string[];
};

export const resumeLocation = "New Haven, CT";

export const resumeExperience: ResumeEntry[] = [
  {
    title: "T&O LDP Associate – Platform/DevOps Engineer",
    org: "The Hartford",
    place: "Hartford, CT",
    dates: "January 2026 – Present",
    bullets: [
      "Delivered engineering work across 21 repositories (214 pull requests authored, 144 merged, as of November 2026) for ATLAS, a shared developer platform used by 4,000+ Hartford engineers (platform figure, November 2026), spanning developer experience, CI/CD automation, cloud workflows, and internal tools.",
      "Built Atlas Studio, a developer-tooling pipeline that turns guide content into narrated 4K/8K walkthrough videos, with automated production and adaptive audio for developer education and onboarding.",
      "Leading the implementation of browser-based Guides (side project): interactive, step-by-step guides that help engineers learn workflows and complete setup as part of self-service onboarding.",
      "Engineered and hardened Harness project provisioning and onboarding, including rerunnable project creation, smoke testing, access configuration, and service-account reconciliation.",
      "Led a zero-downtime, dual-write DynamoDB key migration across the DevOps Intelligence API and data ingestion; also shipped pipeline-query and guide deep-link capabilities.",
      "Improved reliability across developer tooling through cross-platform integration tests, VS Code updater and release-workflow improvements, and an at-least 80% code-coverage threshold for extension development.",
      "Led technical onboarding and knowledge transfer, supported LDP mentorship and orientation, mentored associates and interns, and contributed to university engagement.",
    ],
  },
  {
    title: "Cloud and Reliability Engineering Intern",
    org: "The Hartford",
    place: "Hartford, CT",
    dates: "May 2025 – August 2025",
    bullets: [
      "Provisioned cloud infrastructure with Terraform; ensured compliance with AWS IAM and security protocols.",
      "Developed and deployed a responsive Angular UI integrated with AWS Bedrock for real-time chatbot interactions.",
      "Led prompt engineering and modular pipeline design for processing unstructured internal documentation.",
      "Deployed agentic workflows for autonomous information retrieval, reducing queries by 80% across 800+ engineers.",
      "Engineered a GenAI-powered document chatbot using Claude 3.5 Sonnet and Bedrock, integrating AWS ECS, Lambda, and S3 to support a Retrieval-Augmented Generation (RAG) workflow.",
    ],
  },
  {
    title: "Client Experience Associate",
    org: "The Computer Company",
    place: "Cromwell, CT",
    dates: "February 2024 – March 2024",
    bullets: [
      "Managed PC imaging and Service Board tickets, ensuring efficient IT operations.",
      "Implemented cybersecurity measures based on Bitdefender recommendations.",
      "Utilized Cisco Meraki Portal for network management and optimization.",
      "Monitored and troubleshot alerts from various devices, ensuring minimal downtime.",
      "Upgraded software on devices to enhance security and system integrity.",
      "Leveraged ConnectWise Automate and ConnectWise Manage for streamlined IT operations.",
    ],
  },
  {
    title: "Information Technology Student Technician",
    org: "Gateway IT Department",
    place: "New Haven, CT",
    dates: "October 2022 – May 2023",
    bullets: [
      "Collaborated with IT professionals to repair a script malfunction that affected 36,000+ students and faculty across 12 community colleges.",
      "Troubleshot technical issues in a virtual environment that allowed users more efficient access to their data.",
      "Installed and configured hardware, software, and networks around campus, and updated software such as Bomgar, Windows, macOS, Microsoft Azure, and Active Directory.",
      "Contributed to the team by regularly doing printer maintenance and management.",
    ],
  },
];

export const resumeEducation: ResumeEntry[] = [
  {
    title: "M.S. Computer Information Technology (4+1 Program)",
    org: "Central Connecticut State University",
    place: "New Britain, CT",
    dates: "Expected May 2027",
    bullets: ["Overall GPA: 3.71"],
  },
  {
    title: "B.S. Computer Engineering Technology",
    org: "Central Connecticut State University",
    place: "New Britain, CT",
    dates: "August 2023 – December 2025",
    bullets: [
      "Overall GPA: 3.44",
      "Club involvement: Vice President of IEEE, A.S.O Club",
      "Societies: National Society of Black Engineers, ColorStack",
      "FactSet Student Ambassador",
    ],
  },
];

export const resumeSkills: { name: string; items: string }[] = [
  {
    name: "Cloud & DevOps",
    items:
      "AWS (Lambda, API Gateway, DynamoDB, SES, S3, CloudWatch, Bedrock, ECS), Terraform, GitHub Actions (OIDC), Harness, Jenkins, Cloudflare Workers, Docker (basic), Checkov",
  },
  {
    name: "Web & Software",
    items:
      "Python, TypeScript, React, Vite, Tailwind CSS, Angular, Playwright, C, C++, Cursor AI, Microsoft Office, Google products, Multisim, SOLIDWORKS, Raspberry Pi",
  },
  {
    name: "Engineering",
    items:
      "Electronic circuit prototyping, soldering, blueprint reading, circuit analysis, 3D modeling, 2D drafting and drawings, assembly design, prompt engineering",
  },
  { name: "Hardware", items: "Windows, Linux, printer management, ConnectWise Automate, ConnectWise Manage" },
  { name: "Lab", items: "Research and design/development, integrative workflow, data analysis, Good Laboratory Practice (GLP)" },
  { name: "Leadership", items: "Team leadership, project oversight, social networking, quality control" },
];

export const resumeProjects: ResumeEntry[] = [
  {
    title: "juasoh.com – Personal Portfolio Platform",
    org: "Personal",
    stack: "React, TypeScript, AWS, Terraform",
    dates: "2026 – Present",
    bullets: [
      "Built a pre-rendered React/TypeScript site on Cloudflare Workers with per-page SEO metadata, JSON-LD structured data, a generated sitemap, and GA4 traffic-source attribution.",
      "Designed a serverless contact API (API Gateway, Lambda, DynamoDB, SES) in Terraform with least-privilege IAM, throttling, CloudWatch alarms, and a budget alert, served at aws.juasoh.com.",
      "Automated CI/CD in GitHub Actions with OIDC (no stored keys), unit tests, Terraform validation, Checkov security scanning, and approval-gated deploys.",
    ],
  },
  {
    title: "AI-Powered Lead Generation",
    org: "Personal",
    stack: "Python, OpenAI, PRAW, Airtable",
    bullets: [
      "Automated lead generation and outreach for a home care agency: finds caregiving-related Reddit posts, scores them with AI, and logs leads and outreach in Airtable.",
    ],
  },
  {
    title: "Kate AI – FactSet Externship Hackathon",
    org: "FactSet externship",
    stack: "Python, Streamlit",
    dates: "May 2024",
    bullets: ["Built a smart portfolio manager that answers questions about stocks and portfolios using FactSet and news data."],
  },
];

export const resumeLeadership: ResumeEntry[] = [
  {
    title: "Vice President",
    org: "Institute of Electrical and Electronics Engineers (IEEE), CCSU",
    dates: "July 2023 – April 2024",
    bullets: [
      "Recruited approximately 40 new members during the CCSU involvement fair.",
      "Overhauled the Discord server by introducing bots and channels for improved information organization.",
      "Spearheaded partnerships with financial technology and insurance companies (FactSet, COCC, The Hartford, Travelers) for diversity-focused hiring events.",
    ],
  },
  {
    title: "Committee Member",
    org: "NAAIA Greater Hartford Chapter",
    dates: "May 2026 – Present",
    bullets: [
      "Serves on the Programs, Career Expo, College & University Outreach, and SHINE committees.",
      "Plans professional-development events and an early-career expo, and reaches out to local universities to support student career readiness.",
    ],
  },
  {
    title: "Student Team Mentor",
    org: "Central Connecticut State University",
    bullets: ["Joins weekly sprint reviews with student software teams and guides them on cloud, DevOps, and agile practices."],
  },
  {
    title: "Event Volunteer",
    org: "FIRST Robotics (Hartford)",
    bullets: ["Handled event setup and field resetting for a youth robotics competition."],
  },
];
