export type TechIconId =
  | 'aws'
  | 'azure'
  | 'openstack'
  | 'terraform'
  | 'kubernetes'
  | 'docker'
  | 'gitlab'
  | 'github'
  | 'git'
  | 'grafana'
  | 'zabbix'
  | 'wazuh'
  | 'linux'
  | 'proxmox'
  | 'windows'
  | 'network'
  | 'glpi'
  | 'mysql'
  | 'angular'
  | 'react'
  | 'nextjs'
  | 'dotnet'
  | 'python'
  | 'ts';

export interface TechKeyConfig {
  id: TechIconId;
  assetSlot: `tech-icon-${TechIconId}`;
  name: string;
  shortLabel: string;
  description: string;
  category: 'Cloud' | 'DevOps' | 'IaC' | 'Monitoring' | 'Systems' | 'Development';
  color: string;
  accentText: string;
  shortcutKey: string;
  row: number;
  col: number;
}

export interface ExperienceEntry {
  assetSlot: `experience-${number}`;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
  stack: string[];
}

export interface EducationEntry {
  school: string;
  degree: string;
  period: string;
}

export interface ProjectEntry {
  slug: string;
  assetSlot: `project-${string}`;
  title: string;
  subtitle: string;
  description: string;
  period: string;
  organization: string;
  url?: string;
  category: string;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  bandColor: string;
  mockupBg: string;
  mockupInk: string;
  mockupAccent: string;
  mockupTagline: string;
  highlights: string[];
  stackIcons: TechIconId[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioConfig {
  assets: {
    keyboardHero: string;
    contactMark: string;
  };
  brand: {
    shortName: string;
    displayLine1: string;
    displayLine2: string;
    greeting: string;
    role: string;
    location: string;
    copyrightOwner: string;
    copyrightYear: string;
    starCount: number;
    githubRepoUrl: string;
  };
  navigation: {
    menuLabel: string;
    closeLabel: string;
    themeToggleLabel: string;
    items: NavItem[];
  };
  hero: {
    resumeLabel: string;
    resumeUrl: string;
    resumeFilename: string;
    hireMeLabel: string;
    scrollPromptLabel: string;
  };
  sections: {
    techStack: {
      id: string;
      heading: string;
      hint: string;
    };
    experience: {
      id: string;
      heading: string;
      subtitle: string;
      educationHeading: string;
      certificationHeading: string;
      languagesHeading: string;
    };
    projects: {
      id: string;
      heading: string;
      subtitle: string;
    };
    contact: {
      id: string;
      headingLine1: string;
      headingLine2: string;
      formTitle: string;
      introBeforeEmail: string;
      emailDisplay: string;
      emailAddress: string;
      phoneDisplay: string;
      phoneHref: string;
      introAfterEmail: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      privacyNote: string;
      submitLabel: string;
      submittingLabel: string;
      successMessage: string;
    };
  };
  education: EducationEntry[];
  certifications: string[];
  languages: string[];
  socials: SocialLink[];
  technologies: TechKeyConfig[];
  experiences: ExperienceEntry[];
  projects: ProjectEntry[];
}

export const PORTFOLIO_CONFIG: PortfolioConfig = {
  assets: {
    keyboardHero: 'keyboard-hero',
    contactMark: 'contact-mark',
  },
  brand: {
    shortName: 'Samer N.',
    displayLine1: 'Samer',
    displayLine2: 'Rayen.',
    greeting: 'Hi, I am',
    role: 'Cloud & DevOps Engineering',
    location: 'Building resilient cloud infrastructure, automated CI/CD pipelines, and observable containerized systems across AWS, Azure, OpenStack, Kubernetes, and Terraform.',
    copyrightOwner: 'Samer Rayen Ncib',
    copyrightYear: '2026',
    starCount: 0,
    githubRepoUrl: 'https://github.com/samerxryan',
  },
  navigation: {
    menuLabel: 'Menu',
    closeLabel: 'Close',
    themeToggleLabel: 'Toggle theme',
    items: [
      {id: 'hero', label: 'Home', href: '#hero'},
      {id: 'tech-stack', label: 'Tech Stack', href: '#tech-stack'},
      {id: 'experience', label: 'Experience', href: '#experience'},
      {id: 'projects', label: 'Projects', href: '#projects'},
      {id: 'contact', label: 'Contact', href: '#contact'},
    ],
  },
  hero: {
    resumeLabel: 'Resume (PDF)',
    resumeUrl: '/assets/aistudio/CV_Samer_Rayen_Ncib_Cloud_DevOpsdocx_ecea1d16.pdf',
    resumeFilename: 'CV_Samer_Rayen_Ncib_Cloud_DevOps.pdf',
    hireMeLabel: 'Contact',
    scrollPromptLabel: 'Scroll to Tech Stack',
  },
  sections: {
    techStack: {
      id: 'tech-stack',
      heading: 'Tech Stack',
      hint: '( hint: hover or press a key )',
    },
    experience: {
      id: 'experience',
      heading: 'Experience',
      subtitle: 'Hands-on internships & freelance engineering across Cloud, Systems & Web.',
      educationHeading: 'Education',
      certificationHeading: 'Certification & Training',
      languagesHeading: 'Languages',
    },
    projects: {
      id: 'projects',
      heading: 'Projects',
      subtitle: 'Cloud, DevOps & infrastructure builds at Université Centrale Tunisie.',
    },
    contact: {
      id: 'contact',
      headingLine1: "LET'S BUILD",
      headingLine2: 'TOGETHER',
      formTitle: 'Contact Form',
      introBeforeEmail: 'Reach me directly at ',
      emailDisplay: 'samerrayenncib@gmail.com',
      emailAddress: 'samerrayenncib@gmail.com',
      phoneDisplay: '+216 24 920 561',
      phoneHref: 'tel:+21624920561',
      introAfterEmail: ' or send a message below.',
      nameLabel: 'Full name',
      namePlaceholder: 'Your Name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Your Message',
      messagePlaceholder: 'Tell me about your internship role or project...',
      privacyNote: 'Your contact details are only used to respond to your inquiry.',
      submitLabel: 'Send Message',
      submittingLabel: 'Sending...',
      successMessage: "Message received. I'll get back to you shortly.",
    },
  },
  education: [
    {
      school: 'Université Centrale Tunisie — Tunis',
      degree: 'Engineering Cycle in Computer Science · Cloud & Virtualization (3rd year)',
      period: '2026 – 2027',
    },
    {
      school: 'Université Centrale — Tunis',
      degree: "Bachelor's in Networks & Computer Systems Engineering",
      period: '2021 – 2024',
    },
    {
      school: 'Lycée Mixte de Metlaoui — Gafsa',
      degree: 'Baccalaureate in Experimental Sciences',
      period: '2020',
    },
  ],
  certifications: [
    'AWS Academy Graduate — Introduction to Cloud (Dec 2023)',
    'Preparation tracks: AWS Solutions Architect, SysOps Administrator, Cloud Practitioner Essentials & HCIA-Datacom V1.0',
  ],
  languages: ['Arabic (Native)', 'French (Professional)', 'English (Professional)'],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/samerxryan',
      url: 'https://github.com/samerxryan',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/samer-ryan-ncib-984b9b278',
      url: 'https://www.linkedin.com/in/samer-ryan-ncib-984b9b278/',
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'samerrayenncib@gmail.com',
      url: 'mailto:samerrayenncib@gmail.com',
    },
  ],
  // 6 columns × 4 rows matching Samer Rayen Ncib's Cloud, DevOps, Monitoring & Full-Stack CV
  technologies: [
    // Row 0: Cloud & IaC
    {
      id: 'aws',
      assetSlot: 'tech-icon-aws',
      name: 'AWS',
      shortLabel: 'AWS',
      description: 'Amazon EC2, S3 storage, and RDS cloud migration architectures.',
      category: 'Cloud',
      color: '#f59e0b',
      accentText: '#fffbeb',
      shortcutKey: 'A',
      row: 0,
      col: 0,
    },
    {
      id: 'azure',
      assetSlot: 'tech-icon-azure',
      name: 'Microsoft Azure',
      shortLabel: 'Az',
      description: 'Azure Virtual Machines, Storage, Azure AD, and ARM templates.',
      category: 'Cloud',
      color: '#0284c7',
      accentText: '#f0f9ff',
      shortcutKey: 'Z',
      row: 0,
      col: 1,
    },
    {
      id: 'openstack',
      assetSlot: 'tech-icon-openstack',
      name: 'OpenStack',
      shortLabel: 'OS',
      description: 'Private cloud with Nova, Neutron, Cinder, Swift & Heat orchestration.',
      category: 'Cloud',
      color: '#e11d48',
      accentText: '#fff1f2',
      shortcutKey: 'O',
      row: 0,
      col: 2,
    },
    {
      id: 'terraform',
      assetSlot: 'tech-icon-terraform',
      name: 'Terraform',
      shortLabel: 'TF',
      description: 'Declarative Infrastructure as Code for repeatable cloud environments.',
      category: 'IaC',
      color: '#7b42bc',
      accentText: '#f5f3ff',
      shortcutKey: 'T',
      row: 0,
      col: 3,
    },
    {
      id: 'kubernetes',
      assetSlot: 'tech-icon-kubernetes',
      name: 'Kubernetes',
      shortLabel: 'K8s',
      description: 'Container orchestration experiments and production deployment readiness.',
      category: 'DevOps',
      color: '#326ce5',
      accentText: '#eff6ff',
      shortcutKey: 'K',
      row: 0,
      col: 4,
    },
    {
      id: 'docker',
      assetSlot: 'tech-icon-docker',
      name: 'Docker',
      shortLabel: 'Doc',
      description: 'Docker, Docker Compose, and Swarm containerization workflows.',
      category: 'DevOps',
      color: '#0ea5e9',
      accentText: '#f0f9ff',
      shortcutKey: 'D',
      row: 0,
      col: 5,
    },
    // Row 1: CI/CD, Supervision & Security
    {
      id: 'gitlab',
      assetSlot: 'tech-icon-gitlab',
      name: 'GitLab CI/CD',
      shortLabel: 'GL',
      description: 'Automated build, test, and delivery pipelines for modular apps.',
      category: 'DevOps',
      color: '#e24329',
      accentText: '#fff7ed',
      shortcutKey: 'L',
      row: 1,
      col: 0,
    },
    {
      id: 'github',
      assetSlot: 'tech-icon-github',
      name: 'GitHub Actions',
      shortLabel: 'GH',
      description: 'Repository automation, CI checks, and collaborative code workflows.',
      category: 'DevOps',
      color: '#2c2e33',
      accentText: '#f8fafc',
      shortcutKey: 'H',
      row: 1,
      col: 1,
    },
    {
      id: 'git',
      assetSlot: 'tech-icon-git',
      name: 'Git',
      shortLabel: 'Git',
      description: 'Version control across infrastructure templates and full-stack repos.',
      category: 'DevOps',
      color: '#f05032',
      accentText: '#fff7ed',
      shortcutKey: 'G',
      row: 1,
      col: 2,
    },
    {
      id: 'grafana',
      assetSlot: 'tech-icon-grafana',
      name: 'Grafana',
      shortLabel: 'Grf',
      description: 'Infrastructure dashboards, observability panels, and metric alerts.',
      category: 'Monitoring',
      color: '#f46800',
      accentText: '#fff7ed',
      shortcutKey: 'F',
      row: 1,
      col: 3,
    },
    {
      id: 'zabbix',
      assetSlot: 'tech-icon-zabbix',
      name: 'Zabbix',
      shortLabel: 'Zbx',
      description: 'Enterprise host and network monitoring deployed during ATCT internship.',
      category: 'Monitoring',
      color: '#c81e1e',
      accentText: '#fef2f2',
      shortcutKey: 'B',
      row: 1,
      col: 4,
    },
    {
      id: 'wazuh',
      assetSlot: 'tech-icon-wazuh',
      name: 'Wazuh SIEM',
      shortLabel: 'Wzh',
      description: 'Centralized security event monitoring, alerting, and incident triage.',
      category: 'Monitoring',
      color: '#00a9e0',
      accentText: '#f0f9ff',
      shortcutKey: 'W',
      row: 1,
      col: 5,
    },
    // Row 2: Virtualization, OS & Networks
    {
      id: 'linux',
      assetSlot: 'tech-icon-linux',
      name: 'Ubuntu / Linux',
      shortLabel: 'Tux',
      description: 'Server administration, shell workflows, and containerized hosts.',
      category: 'Systems',
      color: '#1f2126',
      accentText: '#f8fafc',
      shortcutKey: 'U',
      row: 2,
      col: 0,
    },
    {
      id: 'proxmox',
      assetSlot: 'tech-icon-proxmox',
      name: 'Proxmox',
      shortLabel: 'PVE',
      description: 'Hypervisor virtualization and clustered lab infrastructure.',
      category: 'Systems',
      color: '#343b46',
      accentText: '#f8fafc',
      shortcutKey: 'X',
      row: 2,
      col: 1,
    },
    {
      id: 'windows',
      assetSlot: 'tech-icon-windows',
      name: 'Windows Server',
      shortLabel: 'Win',
      description: 'Active Directory, Group Policy, DNS & DHCP administration.',
      category: 'Systems',
      color: '#0078d4',
      accentText: '#f0f9ff',
      shortcutKey: 'I',
      row: 2,
      col: 2,
    },
    {
      id: 'network',
      assetSlot: 'tech-icon-network',
      name: 'VLAN / DNS / DHCP',
      shortLabel: 'Net',
      description: 'Network segmentation, routing services, and uptime supervision.',
      category: 'Systems',
      color: '#0d9488',
      accentText: '#f0fdfa',
      shortcutKey: 'V',
      row: 2,
      col: 3,
    },
    {
      id: 'glpi',
      assetSlot: 'tech-icon-glpi',
      name: 'GLPI',
      shortLabel: 'GLPI',
      description: 'IT asset inventory and incident ticketing integrated with supervision.',
      category: 'Monitoring',
      color: '#1e40af',
      accentText: '#eff6ff',
      shortcutKey: 'M',
      row: 2,
      col: 4,
    },
    {
      id: 'mysql',
      assetSlot: 'tech-icon-mysql',
      name: 'SQL / MySQL',
      shortLabel: 'SQL',
      description: 'Relational schemas, operational datasets, and web backend storage.',
      category: 'Development',
      color: '#00758f',
      accentText: '#ecfeff',
      shortcutKey: 'Q',
      row: 2,
      col: 5,
    },
    // Row 3: Full-Stack Development
    {
      id: 'angular',
      assetSlot: 'tech-icon-angular',
      name: 'Angular',
      shortLabel: 'Ng',
      description: 'Modular front-end architecture powering enterprise and ERP UIs.',
      category: 'Development',
      color: '#dd0031',
      accentText: '#fff1f2',
      shortcutKey: 'N',
      row: 3,
      col: 0,
    },
    {
      id: 'react',
      assetSlot: 'tech-icon-react',
      name: 'React',
      shortLabel: 'Rct',
      description: 'Interactive web applications and responsive SaaS dashboards.',
      category: 'Development',
      color: '#22d3ee',
      accentText: '#082f49',
      shortcutKey: 'R',
      row: 3,
      col: 1,
    },
    {
      id: 'nextjs',
      assetSlot: 'tech-icon-nextjs',
      name: 'Next.js',
      shortLabel: 'Nxt',
      description: 'Full-stack React platforms optimized for speed and SEO.',
      category: 'Development',
      color: '#222429',
      accentText: '#f8fafc',
      shortcutKey: 'E',
      row: 3,
      col: 2,
    },
    {
      id: 'dotnet',
      assetSlot: 'tech-icon-dotnet',
      name: '.NET',
      shortLabel: '.NET',
      description: 'Scalable back-end APIs supporting modular ERP and web platforms.',
      category: 'Development',
      color: '#512bd4',
      accentText: '#f5f3ff',
      shortcutKey: 'C',
      row: 3,
      col: 3,
    },
    {
      id: 'python',
      assetSlot: 'tech-icon-python',
      name: 'Python / Flask',
      shortLabel: 'Py',
      description: 'Automation scripts, lightweight Flask APIs, and infrastructure tooling.',
      category: 'Development',
      color: '#eab308',
      accentText: '#1c1917',
      shortcutKey: 'P',
      row: 3,
      col: 4,
    },
    {
      id: 'ts',
      assetSlot: 'tech-icon-ts',
      name: 'JavaScript / TS',
      shortLabel: 'TS',
      description: 'Typed front-end logic and modern responsive web engineering.',
      category: 'Development',
      color: '#2563eb',
      accentText: '#eff6ff',
      shortcutKey: 'J',
      row: 3,
      col: 5,
    },
  ],
  experiences: [
    {
      assetSlot: 'experience-0',
      role: 'Freelance Web Developer & Designer',
      company: 'Self-Employed',
      location: 'Gafsa, Tunisia · Remote',
      period: 'Mar 2021 - Present',
      highlights: [
        'Designed and developed modern, responsive web applications with React, Angular, Next.js, and .NET.',
        'Delivered scalable full-stack platforms including e-commerce stores, SaaS apps, and business portals.',
        'Crafted clean user interfaces and front-end integrations tailored to functional client needs.',
      ],
      stack: ['React', 'Angular', 'Next.js', '.NET', 'TypeScript'],
    },
    {
      assetSlot: 'experience-1',
      role: 'Systems Administrator Intern',
      company: 'ATCT — Agence Tunisienne de Coopération Technique',
      location: 'Tunis, Tunisia',
      period: 'Sep 2025 - Dec 2025',
      highlights: [
        'Deployed an infrastructure supervision and incident management system for operational tracking.',
        'Integrated monitoring, ticketing, and security platforms to centralize alerts and visibility.',
        'Supported day-to-day alert triage, system reliability, and incident follow-up.',
      ],
      stack: ['Zabbix', 'Wazuh', 'GLPI', 'Linux'],
    },
    {
      assetSlot: 'experience-2',
      role: 'Network & Systems Engineering Intern',
      company: 'Tunisie Telecom',
      location: 'Tunis, Tunisia',
      period: 'Jan 2025 - Apr 2025',
      highlights: [
        'Implemented a network supervision solution across enterprise infrastructure.',
        'Configured and administered VLANs, DHCP, DNS, and Windows Server environments.',
        'Monitored service availability and assisted with network resource administration.',
      ],
      stack: ['VLAN / DNS / DHCP', 'Windows Server', 'Linux'],
    },
    {
      assetSlot: 'experience-3',
      role: 'Web Developer Intern',
      company: 'Compagnie des Phosphates de Gafsa (CPG)',
      location: 'Gafsa, Tunisia',
      period: 'Feb 2024 - Jun 2024',
      highlights: [
        'Built an industrial supervision web platform designed for real-time process tracking.',
        'Developed front-end interfaces and data integrations feeding live supervision indicators.',
        'Connected web dashboards to the industrial environment using Node-RED and MySQL.',
      ],
      stack: ['JavaScript', 'MySQL', 'Angular'],
    },
  ],
  projects: [
    {
      slug: 'erp-cicd',
      assetSlot: 'project-erp-cicd',
      title: 'Modular ERP & CI/CD',
      subtitle: 'Angular, .NET, Docker, GitLab CI/CD, K8s & Terraform',
      description:
        'Designed a modular enterprise ERP system with an Angular front end and .NET back end, containerized with Docker and delivered through automated GitLab CI/CD pipelines. Prepared Kubernetes orchestration, Terraform infrastructure-as-code, and Grafana metric dashboards.',
      period: 'Academic Project · 2026',
      organization: 'Université Centrale Tunisie',
      category: 'DevOps & Full-Stack',
      gradientFrom: '#5b21b6',
      gradientVia: '#4338ca',
      gradientTo: '#1e1b4b',
      bandColor: 'rgba(255,255,255,0.09)',
      mockupBg: '#0b0e1e',
      mockupInk: '#f5f3ff',
      mockupAccent: '#a78bfa',
      mockupTagline: 'Automated ERP Delivery Pipeline',
      highlights: [
        'Modular Angular + .NET architecture packaged in Docker containers',
        'Automated integration & delivery via GitLab CI/CD pipelines',
        'Kubernetes orchestration, Terraform IaC & Grafana observability',
      ],
      stackIcons: ['angular', 'dotnet', 'docker', 'gitlab'],
    },
    {
      slug: 'openstack-cloud',
      assetSlot: 'project-openstack-cloud',
      title: 'OpenStack Private Cloud',
      subtitle: 'Nova, Neutron, Cinder, Swift & Heat Automation',
      description:
        'Designed and deployed a private cloud environment powered by OpenStack. Managed virtual machines, software-defined networking, and block/object storage while automating resource provisioning with Heat templates and OpenStack CLI.',
      period: 'Dec 2024',
      organization: 'Université Centrale Tunisie',
      category: 'Private Cloud',
      gradientFrom: '#be123c',
      gradientVia: '#9f1239',
      gradientTo: '#4c0519',
      bandColor: 'rgba(255,255,255,0.10)',
      mockupBg: '#1b0910',
      mockupInk: '#fff1f2',
      mockupAccent: '#fb7185',
      mockupTagline: 'Private Cloud & Heat Orchestration',
      highlights: [
        'Compute, networking & storage managed via Nova, Neutron, Cinder & Swift',
        'Automated VM & topology provisioning using Heat templates',
        'Operational administration via OpenStack CLI',
      ],
      stackIcons: ['openstack', 'linux', 'terraform', 'network'],
    },
    {
      slug: 'docker-proxmox',
      assetSlot: 'project-docker-proxmox',
      title: 'Containers & Virtualization',
      subtitle: 'Docker, Swarm, Kubernetes & Proxmox Lab',
      description:
        'Built and ran containerized applications with Docker, experimented with multi-node orchestration in Docker Swarm and Kubernetes, and administered virtualized server infrastructure using Proxmox.',
      period: 'Nov 2024',
      organization: 'Université Centrale Tunisie',
      category: 'Virtualization & Containers',
      gradientFrom: '#0369a1',
      gradientVia: '#0284c7',
      gradientTo: '#0c4a6e',
      bandColor: 'rgba(255,255,255,0.10)',
      mockupBg: '#081b2a',
      mockupInk: '#f0f9ff',
      mockupAccent: '#38bdf8',
      mockupTagline: 'Container Clusters on Proxmox',
      highlights: [
        'Production-style container builds and execution with Docker',
        'Orchestration experiments across Docker Swarm and Kubernetes',
        'Virtualized multi-host lab administration with Proxmox',
      ],
      stackIcons: ['docker', 'kubernetes', 'proxmox', 'linux'],
    },
    {
      slug: 'azure-arm',
      assetSlot: 'project-azure-arm',
      title: 'Azure Infrastructure',
      subtitle: 'Virtual Machines, Storage & ARM Templates',
      description:
        'Provisioned cloud infrastructure on Microsoft Azure combining Virtual Machines and managed storage accounts, automated through declarative ARM templates for consistent, repeatable deployments.',
      period: 'Sep 2024 – Oct 2024',
      organization: 'Université Centrale Tunisie',
      category: 'Public Cloud · IaC',
      gradientFrom: '#1d4ed8',
      gradientVia: '#0369a1',
      gradientTo: '#0f172a',
      bandColor: 'rgba(255,255,255,0.10)',
      mockupBg: '#08152b',
      mockupInk: '#eff6ff',
      mockupAccent: '#60a5fa',
      mockupTagline: 'Declarative Azure Deployments',
      highlights: [
        'Deployed scalable Azure Virtual Machines & storage services',
        'Standardized resource provisioning with ARM Templates',
        'Integrated identity concepts with Azure AD fundamentals',
      ],
      stackIcons: ['azure', 'terraform', 'windows', 'network'],
    },
    {
      slug: 'aws-migration',
      assetSlot: 'project-aws-migration',
      title: 'Enterprise AWS Migration',
      subtitle: 'On-Premises to EC2, Amazon S3 & RDS',
      description:
        'Planned and executed a migration scenario moving an enterprise application from on-premises infrastructure to Amazon Web Services using compute (EC2), durable object storage (S3), and managed relational databases (RDS).',
      period: 'Oct 2024',
      organization: 'Université Centrale Tunisie',
      category: 'Cloud Migration',
      gradientFrom: '#c2410c',
      gradientVia: '#b45309',
      gradientTo: '#292524',
      bandColor: 'rgba(254,240,138,0.11)',
      mockupBg: '#1c1208',
      mockupInk: '#fffbeb',
      mockupAccent: '#fbbf24',
      mockupTagline: 'EC2 · S3 · RDS Architecture',
      highlights: [
        'Assessed on-premises dependencies and designed target AWS topology',
        'Migrated compute tiers to Amazon EC2 and static assets to S3',
        'Structured managed relational data layer with Amazon RDS',
      ],
      stackIcons: ['aws', 'mysql', 'linux', 'grafana'],
    },
  ],
};
