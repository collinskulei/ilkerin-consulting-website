// Static site content shared by navigation, footer and pages.
// Copy comes from the current ilkerinconsulting.com site unless marked "NEW COPY",
// which is draft text for the client to review.

export type Service = {
  slug: string;
  title: string;
  /** Short line for cards. */
  summary: string;
  /** Full description (from the current site). */
  description: string;
  items: string[];
};

export const services: Service[] = [
  {
    slug: "tax-compliance",
    title: "Tax and Compliance",
    summary:
      "Keep your institution compliant with tax law, AML/CTF rules and new financial-sector regulation.",
    description:
      "Stay ahead of regulatory changes and maintain compliance with our comprehensive tax and compliance services. We offer guidance on new laws and regulations, tax compliance for financial services, and risk planning and mitigation to help you navigate the complex regulatory landscape.",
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
    description:
      "Empower your workforce and foster a thriving organizational culture with our people development services. We provide workplace mental wellness programs, conflict resolution and mediation, and team-building activities designed to enhance performance, collaboration, and employee satisfaction.",
    items: [
      "Pension Schemes Good Governance",
      "Board Evaluations and Trainings",
      "Tax and Financial Reporting",
      "ICT, Cybersecurity and Data Protection",
      "Green Finance Training for CEOs",
      "Team Building, People Development and Workplace Mental Wellness",
      "Conflict Resolution and Mediation",
    ],
  },
  {
    slug: "corporate-finance",
    title: "Corporate Finance Advisory",
    summary:
      "From licensing to capital raising and deal structuring, advice that helps you grow with confidence.",
    description:
      "Navigate the complexities of corporate finance with our expert advisory services. From financial institution licensing support to capital raising and strategic planning, we provide the insights and strategies you need to optimize your financial performance and achieve sustainable growth.",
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
    description:
      "Leverage the power of technology and data to drive your business forward. Our services include ICT system audits, cybersecurity assurance, and business process automation, ensuring your organization remains secure, efficient, and competitive in the digital age.",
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

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export type Industry = { slug: string; name: string; tagline: string; services: string[] };

export const industries: Industry[] = [
  {
    slug: "banks",
    name: "Banks and Microfinance Banks",
    tagline: "Helping traditional and microfinance banks achieve sustainable growth.",
    services: ["tax-compliance", "corporate-finance", "technology-data", "people-development"],
  },
  {
    slug: "digital-credit-providers",
    name: "Digital Credit Providers",
    tagline: "Driving innovation in digital lending solutions.",
    services: ["corporate-finance", "tax-compliance", "technology-data"],
  },
  {
    slug: "pension-investment",
    name: "Pension Funds and Investment Firms",
    tagline: "Maximizing returns and securing your financial future.",
    services: ["people-development", "corporate-finance", "tax-compliance"],
  },
  {
    slug: "regulators",
    name: "Financial Service Sector Regulators",
    tagline: "Promoting compliance and governance excellence in finance.",
    services: ["tax-compliance", "people-development", "technology-data"],
  },
];

export const company = {
  intro:
    "We help unlock growth and ensure unwavering compliance in the digital financial services space.",
  about:
    "Ilkerin Consulting is dedicated to helping businesses in the financial sector achieve growth, compliance, and sustainability. Our expert team provides innovative solutions tailored to your unique needs.",
  approach:
    "We go deep to unlock insight and have the courage to act. We bring the right people together to challenge established thinking and drive transformation. We work with our clients to build the capabilities that enable organizations to achieve sustainable advantage. We are shaping the future. Together.",
  mission:
    "To equip our clients with practical and innovative solutions to scale their businesses and build a dependable firm that attracts and empowers exceptional talent.",
  // Value names are from the current site; the one-line descriptions are NEW COPY.
  values: [
    { name: "Integrity", text: "We give honest, independent advice and keep our clients' trust." },
    { name: "Innovation", text: "We look for practical new ways to solve old problems." },
    { name: "Teamwork", text: "We work alongside our clients and bring the right people together." },
    { name: "Eco-friendliness", text: "We support sustainable finance and responsible business." },
  ],
};

export type Testimonial = { quote: string; name: string; company: string };

export const testimonials: Testimonial[] = [
  {
    quote:
      "The Ilkerin team provided exceptional support during our recent regulatory compliance review. Their deep knowledge of the financial sector and personalized approach made the process seamless. We're confident in our compliance strategy and appreciate the ongoing support they provide.",
    name: "Kevin Omondi",
    company: "Watu Credit Limited",
  },
  {
    quote:
      "Partnering with Ilkerin for our data governance needs was one of the best decisions we made. Their team guided us through every step, ensuring compliance and enhancing our data security. We now have a robust data management framework that aligns perfectly with our operational goals.",
    name: "Mary Njeri",
    company: "Aventus Technologies Limited",
  },
  {
    quote:
      "Ilkerin's expertise in corporate finance advisory has been instrumental in our growth. Their strategic insights and meticulous approach helped us secure the right funding and streamline our operations. We're now better positioned to scale our business and achieve our long-term goals.",
    name: "John Mwangi",
    company: "Fincorp Credit Limited",
  },
];

/** Client logos in /public/clients (from the current site). */
export const clients = [
  { name: "Watu", logo: "watu.jpg" },
  { name: "NSSF", logo: "nssf.jpg" },
  { name: "Public Service Superannuation Fund", logo: "pssf.png" },
  { name: "United Nations Joint Staff Pension Fund", logo: "unjspf.jpg" },
  { name: "Agricultural Finance Corporation", logo: "afc.jpg" },
  { name: "Fincorp Credit", logo: "fincorp-credit.jpg" },
  { name: "Aventus Technologies", logo: "aventus.jpg" },
  { name: "Bamba", logo: "bamba.jpg" },
  { name: "Oye", logo: "oye.jpg" },
  { name: "OYA Micro-Credit Kenya", logo: "oya-microcredit.png" },
  { name: "Girls First Finance", logo: "girls-first-finance.jpg" },
  { name: "Digivante Africa", logo: "digivante-africa.jpg" },
  { name: "Afrinet Global", logo: "afrinet-global.jpg" },
  { name: "Liaison Group", logo: "liaison-group.jpg" },
  { name: "Wintara", logo: "wintara.jpg" },
  { name: "County Government of Kajiado", logo: "kajiado-county.png" },
  { name: "Kenya Utalii College", logo: "kenya-utalii-college.jpg" },
  { name: "Lonza", logo: "lonza.jpg" },
  { name: "GLAD", logo: "glad.jpg" },
  { name: "MO", logo: "mo.jpg" },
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
