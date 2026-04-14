export const siteConfig = {
  siteName: "Civic Ledger",
  description:
    "A publishing platform for long-form political analysis, research, books, reviews, and public scholarship.",
  faculty: {
    name: "Dr. Krishan Kumar",
    title: "Professor of Political Science",
    institution: "Centre for Democratic Inquiry",
    location: "New Delhi, India",
    shortBio:
      "Dr. Krishan Kumar writes on democratic institutions, comparative politics, and the language of political judgment in public life.",
    longBio:
      "This platform gathers books, reviews, peer-reviewed research, public essays, and current political commentary in one editorial archive. The goal is to make serious scholarship legible to both academic readers and the wider public sphere.",
    focusAreas: [
      "Comparative democracy",
      "South Asian politics",
      "Constitutionalism",
      "Political theory",
    ],
    affiliationLine:
      "Researching institutions, public reasoning, and democratic resilience.",
    email: "faculty@example.edu",
  },
  navigation: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/works", label: "Works" },
    { href: "/commentary", label: "Commentary" },
    { href: "/dashboard/moderation", label: "Moderation" },
  ],
  footerLinks: [
    { href: "/works", label: "Research and Writing" },
    { href: "/about", label: "Faculty Profile" },
    { href: "mailto:faculty@example.edu", label: "Contact" },
  ],
  socialLinks: [
    { href: "https://scholar.google.com", label: "Google Scholar" },
    { href: "https://orcid.org", label: "ORCID" },
  ],
} as const;
