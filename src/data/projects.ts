export interface ProjectLink {
  label: string;
  href: string;
}

export type Pillar = "creativity" | "analytics" | "planning";

export interface Project {
  id: string;
  index: number;
  name: string;
  org: string;
  thesis: string;
  description: string;
  pillars: Pillar[];
  tools: string[];
  metric?: string;
  year?: string;
  links: ProjectLink[];
  image?: string;
  accentOverride?: string;
}

export const projects: Project[] = [
  {
    id: "schindler",
    index: 1,
    name: 'Employer Branding — "Pride of Work"',
    org: "Schindler India · MBA Internship",
    thesis: "An employer brand, pitched to the C-suite.",
    description:
      "Built the full plan of action for Schindler's \"Pride of Work\" employer-branding programme — content, creative, and channel strategy — and presented it to the Chief People Officer and Group HR Director. Also designed identities for the onboarding and volunteering programmes.",
    pillars: ["creativity", "planning"],
    tools: ["Employer branding", "Content strategy", "Logo & identity"],
    metric: "Presented to CPO & Group HR Director",
    year: "2020",
    links: [],
  },
  {
    id: "vguard",
    index: 2,
    name: "Appliances e-Commerce & Brand Content",
    org: "V-Guard Industries",
    thesis: "₹11 Cr in brand-driven sales, content-first.",
    description:
      "Ran a $360K branding budget across Amazon.in and Flipkart for the Appliances portfolio, generating ₹11 Cr (~$13M) in brand-driven sales. Wrote descriptions for 100+ products, built sub-positioning and CVPs from consumer insight, produced Sponsored Brand videos, and cut content turnaround 36% with new SLAs. Among the first to fold GenAI (Midjourney, DALL·E, ChatGPT) into the creative pipeline.",
    pillars: ["creativity", "analytics", "planning"],
    tools: ["Premiere", "After Effects", "Midjourney", "A+ Content", "Consumer insight"],
    metric: "₹11 Cr brand-driven sales · −36% content TAT",
    year: "2021–23",
    links: [],
  },
  {
    id: "cocoblu",
    index: 3,
    name: "Softline Private Brands — Performance Marketing",
    org: "Cocoblu Retail (Amazon)",
    thesis: "$2.5M in spend, engineered to 3× RoI.",
    description:
      "Owned the marketing mandate for 13 fashion brands with a $2.5M annual budget across Amazon Ads, Google, and Meta. Built weekly dashboards tracking CTR, CPC, and ACoS to steer optimization, and drove a $143K Symbol Premium launch at 3× RoI with a 400+ daily AMS order run-rate, holding a $2.1M monthly net sales value.",
    pillars: ["analytics", "planning"],
    tools: ["Amazon Ads", "Google Ads", "Meta", "Performance dashboards"],
    metric: "$2.5M budget · 3× RoI · $143K launch",
    year: "2024",
    links: [],
  },
  {
    id: "tilco",
    index: 4,
    name: "Amazon Catalog & Content System",
    org: "Tilco Trading",
    thesis: "Ten markets, one content engine, measurable lift.",
    description:
      "Leads a cross-regional team of 6 across the Philippines and Pakistan, owning catalog architecture and creative strategy across 10 Amazon markets. Built 132 variation families that lifted CVR on weak SKUs by 56%, drove a 40% average CTR uplift through image optimization and A/B testing, and ran 15+ consumer and stakeholder surveys to steer product and go-to-market. Cut image-production turnaround 33% with AI-driven workflows and codified 8 mission-critical SOPs.",
    pillars: ["creativity", "analytics", "planning"],
    tools: ["A/B testing", "Consumer surveys", "A+ Content", "AI creative workflows", "SOP design"],
    metric: "+56% CVR · +40% CTR · 10 markets",
    year: "2024–present",
    links: [],
  },
];
