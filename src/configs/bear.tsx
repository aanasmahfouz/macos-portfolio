import type { BearData } from "~/types";

const bear: BearData[] = [
  {
    id: "profile",
    title: "Profile",
    icon: "i-ph:paw-print",
    md: [
      {
        id: "about-me",
        title: "About Me",
        file: "markdown/about-me.md",
        icon: "i-ph:shield-star",
        excerpt: "Anas Mahfouz — Full-Stack & Creative Developer based in Monufia, Egypt."
      },
      {
        id: "github-stats",
        title: "Engineering & GitHub",
        file: "markdown/github-stats.md",
        icon: "i-fa6-brands:github",
        excerpt: "Language breakdown, production architecture & shipped builds for @aanasmahfouz."
      },
      {
        id: "about-site",
        title: "About This Site",
        file: "markdown/about-site.md",
        icon: "i-ph:browser",
        excerpt: "Interactive macOS 26 Tahoe portfolio built with React, TypeScript & UnoCSS."
      }
    ]
  },
  {
    id: "project",
    title: "Projects",
    icon: "i-ph:git-branch",
    md: [
      {
        id: "toulon-fragrance",
        title: "Toulon Fragrance (Private)",
        file: "markdown/toulon-fragrance.md",
        icon: "i-ph:sparkle",
        excerpt: "Luxury Egyptian perfume house e-commerce built with Next.js, Redis & Resend. (Private GitHub repo — live demo available)",
        link: "https://aanasmahfouz-toulon-fragrance.vercel.app/"
      },
      {
        id: "adham-portfolio",
        title: "Adham Portfolio",
        file: "https://raw.githubusercontent.com/aanasmahfouz/adham-portfolio/main/README.md",
        icon: "i-ph:code",
        excerpt: "Editorial WebGL portfolio built with Svelte 5 & Three.js GLSL displacement shaders.",
        link: "https://adham-portfolio-pi.vercel.app"
      },
      {
        id: "figma-clone",
        title: "FigPro (Figma Clone)",
        file: "https://raw.githubusercontent.com/aanasmahfouz/figma-clone/main/README.md",
        icon: "i-ph:paint-brush",
        excerpt: "Real-time collaborative vector design editor with Next.js 16, Fabric.js & Liveblocks.",
        link: "https://github.com/aanasmahfouz/figma-clone"
      },
      {
        id: "zoom-clone",
        title: "Yoom (Zoom Clone)",
        file: "https://raw.githubusercontent.com/aanasmahfouz/zoom-clone/main/README.md",
        icon: "i-ph:video-camera",
        excerpt: "Enterprise real-time video conferencing platform with Next.js 15, Stream SDK & Clerk.",
        link: "https://github.com/aanasmahfouz/zoom-clone"
      },
      {
        id: "town-team",
        title: "Town Team",
        file: "https://raw.githubusercontent.com/aanasmahfouz/town-team/main/README.md",
        icon: "i-ph:globe",
        excerpt: "Interactive e-commerce fashion showcase with 60 FPS canvas scrubbing, GSAP & Lenis.",
        link: "https://town-team-lovat.vercel.app"
      },
      {
        id: "star-studio",
        title: "Star Studio",
        file: "https://raw.githubusercontent.com/aanasmahfouz/star-studio/main/README.md",
        icon: "i-ph:shield-star",
        excerpt: "Haute couture editorial fashion house with Locomotive Scroll, GSAP & Framer Motion.",
        link: "https://github.com/aanasmahfouz/star-studio"
      },
      {
        id: "ralph-lauren-experience",
        title: "Ralph Lauren Experience",
        file: "https://raw.githubusercontent.com/aanasmahfouz/ralph-lauren-experience/main/README.md",
        icon: "i-ph:desktop",
        excerpt: "Awwwards-style editorial web experience crafted with GSAP ScrollTrigger & Locomotive.",
        link: "https://ralph-lauren-experience.vercel.app"
      },
      {
        id: "orvante-agency",
        title: "Orvante Agency",
        file: "https://raw.githubusercontent.com/aanasmahfouz/orvante-agency/main/README.md",
        icon: "i-ph:briefcase",
        excerpt: "Strategic brand & digital design agency editorial landing page.",
        link: "https://orvante-agency.vercel.app"
      },
      {
        id: "grilli",
        title: "Grilli",
        file: "https://raw.githubusercontent.com/aanasmahfouz/grilli/main/README.md",
        icon: "i-ph:compass",
        excerpt: "Fine dining & culinary restaurant showcase with 3D parallax & table reservations.",
        link: "https://aanasmahfouz.github.io/grilli/"
      },
      {
        id: "leon-vasari-filmography",
        title: "Leon Vasari Filmography",
        file: "https://raw.githubusercontent.com/aanasmahfouz/leon-vasari-filmography/main/README.md",
        icon: "i-ph:play-circle",
        excerpt: "Archival interactive 3D VHS filmography hero in pure HTML5, CSS3 3D & ES6+ JS.",
        link: "https://leon-vasari-filmography-tan.vercel.app"
      }
    ]
  }
];

export default bear;
