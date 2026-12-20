import type { WebsitesData } from "~/types";
import user from "./user";

const websites: WebsitesData = {
  favorites: {
    title: "SNS Links",
    sites: [
      {
        id: "my-email",
        title: "Email",
        img: "img/sites/gmail.svg",
        link: `mailto:${user.email}`
      },
      {
        id: "my-github",
        title: "GitHub",
        img: "img/sites/github.svg",
        link: user.githubUrl
      },
      {
        id: "my-linkedin",
        title: "LinkedIn",
        img: "img/sites/linkedin.svg",
        link: user.linkedinUrl
      },
      {
        id: "project-toulon",
        title: "Toulon",
        img: "img/icons/launchpad/toulon.svg",
        link: "https://aanasmahfouz-toulon-fragrance.vercel.app/",
        inner: true
      },
      {
        id: "project-adham",
        title: "Adham Folio",
        img: "img/icons/launchpad/adham-portfolio.svg",
        link: "https://adham-portfolio-pi.vercel.app",
        inner: true
      },
      {
        id: "project-town-team",
        title: "Town Team",
        img: "img/icons/launchpad/town-team.svg",
        link: "https://town-team-lovat.vercel.app",
        inner: true
      },
      {
        id: "project-orvante",
        title: "Orvante",
        img: "img/icons/launchpad/orvante.svg",
        link: "https://orvante-agency.vercel.app",
        inner: true
      },
      {
        id: "project-ralph-lauren",
        title: "Ralph Lauren",
        img: "img/icons/launchpad/ralph-lauren.svg",
        link: "https://ralph-lauren-experience.vercel.app",
        inner: true
      }
    ]
  },
  freq: {
    title: "Frequently Visited",
    sites: [
      {
        id: "freq-hacker-news",
        title: "Hacker News",
        img: "img/sites/hacker.svg",
        link: "https://news.ycombinator.com/"
      },
      {
        id: "freq-github",
        title: "GitHub",
        img: "img/sites/github.svg",
        link: "https://github.com/"
      },
      {
        id: "freq-dribbble",
        title: "Dribbble",
        img: "img/sites/dribbble.svg",
        link: "https://dribbble.com/"
      },
      {
        id: "freq-leetcode",
        title: "LeetCode",
        img: "img/sites/leetcode.svg",
        link: "https://leetcode.com/"
      },
      {
        id: "freq-artstation",
        title: "ArtStation",
        img: "img/sites/artstation.svg",
        link: "https://www.artstation.com/"
      }
    ]
  }
};

export default websites;
