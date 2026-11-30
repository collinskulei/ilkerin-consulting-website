// Static site content shared by navigation, footer and pages.
// Services and industries come from the current ilkerinconsulting.com site.

export type Service = {
  slug: string;
  title: string;
  summary: string;
  items: string[];
};

export const services: Service[] = [
  {
    slug: "tax-compliance",
    title: "Tax and Compliance",
    summary:
      "Keep your institution compliant with tax law, AML/CTF rules and new financial-sector regulation.",
    items: [
      "AML/CTF Compliance",
      "ESG IFRS S1 & S2 Compliance",
      "Risk Planning and Mitigation",
      "Financial Sector Regulatory Reporting",
      "Tax Compliance for Financial Services",
      "New Laws and Regulations",
    ],
  },
  {
    slug: "people-development",
    title: "People Development",
    summary:
      "Governance, board and technical training that builds capable leaders and resilient teams.",
    items: [
      "Pension Schemes Good Governance",
      "Board Evaluations and Trainings",
      "Tax and Financial Reporting",
      "ICT, Cybersecurity and Data Protection",
      "Green Finance Training for CEOs",
      "Team Building, People Development and Workplace Mental Wellness",
    ],
  },
  {
    slug: "corporate-finance",
    title: "Corporate Finance Advisory",
    summary:
      "From licensing to capital raising and deal structuring, advice that helps you grow with confidence.",
    items: [
      "Financial Institutions Licensing Support",
      "Capital Raising",
      "Strategic Planning",
      "Deal Negotiations and Structuring",
      "ESG Policy Frameworks and Budgeting",
      "Corporate Due Diligence",
      "Financial Modelling and Feasibility Studies",
    ],
  },
  {
    slug: "technology-data",
    title: "Technology and Data",
    summary:
      "Audits, assurance and data governance for the systems your financial services run on.",
    items: [
      "ICT System Audits",
      "Cybersecurity Assurance",
      "Financial Systems Quality Assurance",
      "Data Governance",
      "Business Processes Automation",
      "Digital Platforms and Product Design",
    ],
  },
];

export const industries = [
  "Banks and Microfinance Banks",
  "Digital Credit Providers",
  "Pension Funds and Investment Firms",
  "Financial Service Sector Regulators",
];

export type NavItem = { href: string; label: string; children?: NavItem[] };

export const mainNav: NavItem[] = [
  { href: "/about", label: "About" },
  {
    href: "/services",
    label: "Services",
    children: services.map((s) => ({ href: `/services/${s.slug}`, label: s.title })),
  },
  { href: "/industries", label: "Industries" },
  { href: "/insights", label: "Insights" },
  { href: "/team", label: "Team" },
  { href: "/contact", label: "Contact" },
];

export const consultationCta = { href: "/book-consultation", label: "Book a free consultation" };
