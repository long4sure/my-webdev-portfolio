/**
 * Every piece of text on the site lives here.
 */

export interface Hero {
  lines: string[];
  intro: string;
  photo: { alt: string; badges: string[] };
  /** Counted up when the page opens. */
  stats: { value: number; suffix?: string; label: string }[];
  cue: string;
}

export interface TimelineItem {
  when: string;
  /** May contain {months}, counted from `About.since`. */
  what: string;
  where: string;
}

export interface Photo {
  /** File name in public/images, without the width. */
  file: string;
  alt: string;
}

export interface About {
  title: string;
  /** Start date at Phoenix Evolution, as YYYY-MM-DD. */
  since: string;
  statement: string;
  photos: Photo[];
  timeline: TimelineItem[];
}

export interface TextItem {
  title: string;
  text: string;
}

export interface Value {
  title: string;
  intro: string;
  items: TextItem[];
}

export type IllustrationType =
  | "dashboard"
  | "reskin"
  | "conversions"
  | "reporting";

export interface Project {
  name: string;
  tag: string;
  /** Leave empty until the client is cleared for public use; `context` is shown instead. */
  clientName: string;
  context: string;
  illustration: { type: IllustrationType; caption: string };
  title: string;
  body: string[];
  highlights: string[];
  stack: string[];
}

export interface Process {
  title: string;
  intro: string;
  outro: string;
  steps: TextItem[];
}

export interface Screenshot {
  /** Shown on the picture. */
  label: string;
  alt: string;
}

export interface Build {
  title: string;
  intro: string;
  compare: {
    before: Screenshot;
    after: Screenshot;
    /** Name of the slider, for screen readers. */
    aria: string;
    /** Its position, for screen readers. {percent} is how much of the old site shows. */
    position: string;
  };
  steps: TextItem[];
  results: { value: number; label: string }[];
  links: ContactLink[];
}

export interface ToolGroup {
  name: string;
  items: string[];
  /** Items to highlight as AI tools. */
  ai?: string[];
}

export interface Toolbox {
  title: string;
  intro: string;
  groups: ToolGroup[];
}

export interface ContactDetail {
  text: string;
  href: string;
}

export interface ContactLink {
  label: string;
  href: string;
  primary?: boolean;
  external?: boolean;
}

export interface FormField {
  name: "name" | "email" | "subject" | "message";
  type: "text" | "email" | "textarea";
  label: string;
  placeholder: string;
  required: boolean;
  autoComplete?: string;
  /** Shown under the field when it is left empty. */
  requiredMessage?: string;
  /** Shown under the field when the value has the wrong format. */
  invalidMessage?: string;
}

export interface ContactForm {
  /** Formspree endpoint. */
  endpoint: string;
  /** Name of the form, for screen readers. */
  aria: string;
  fields: FormField[];
  submit: string;
  submitting: string;
  status: {
    sending: string;
    success: string;
    /** Required fields are empty. */
    incomplete: string;
    /** Formspree refused the message or had a problem. */
    failed: string;
    offline: string;
  };
}

export interface Contact {
  title: string;
  text: string;
  details: ContactDetail[];
  links: ContactLink[];
  form: ContactForm;
}

/** What search engines and link previews show. */
export interface Meta {
  /** Live address, without a slash at the end. */
  url: string;
  title: string;
  description: string;
  /** Image for link previews, 1200 by 630, in public/. */
  preview: { src: string; alt: string };
}

/** Facts about me for search engines, as structured data. */
export interface Person {
  name: string;
  givenName: string;
  familyName: string;
  /** Only facts that the page shows too. */
  description: string;
  image: string;
  jobTitle: string;
  employer: string;
  school: string;
  city: string;
  /** Two-letter code. */
  country: string;
  /** Labels of the contact links that are my own profiles. */
  profiles: string[];
}

export interface NotFound {
  metaTitle: string;
  title: string;
  text: string;
  link: string;
}

/** Chapter names shown in the header menu. Projects use their own `name`. */
export interface ChapterNames {
  about: string;
  value: string;
  process: string;
  build: string;
  toolbox: string;
  contact: string;
}

/** Short interface labels that are not part of the story. */
export interface Labels {
  skip: string;
  /** Name of the logo link, for screen readers. */
  logoAria: string;
  /** Shown in the opening sequence, beside the logo and across the footer. */
  fullName: string;
  menu: string;
  menuAria: string;
  menuKey: string;
  menuKeyApple: string;
  themeToDark: string;
  themeToLight: string;
  headerCta: string;
  paletteAria: string;
  palettePlaceholder: string;
  paletteInputAria: string;
  paletteHint: string;
  /** Menu name for the first chapter, which has none of its own. */
  menuStart: string;
  menuChapter: string;
  menuAction: string;
  menuCopyEmail: string;
  /** Goes before a contact link's label, as in "Open GitHub". */
  menuOpenLink: string;
  menuSwitchTheme: string;
  menuOpenTerminal: string;
  menuNoResults: string;
  emailCopied: string;
  /** Goes before the client name or context, as in "For an insurance company". */
  projectFor: string;
  projectStack: string;
  /** Name of the chapter dots on the progress line, for screen readers. */
  chapterDotsAria: string;
  footerChapters: string;
  footerLinks: string;
  footerPlace: string;
  /** Goes after the current time in `footerPlace`, as in "3:07 PM local time". */
  footerTime: string;
  backToTop: string;
  /** {year} is the year of the build. */
  footer: string;
}

/** The chapters a bug hides in. */
export type BugId = "about" | "value" | "conversions" | "toolbox" | "contact";

export interface BugHunt {
  /** {count} and {total} are filled in. */
  progress: string;
  /** Shown by the terminal, for the next bug to find. */
  hints: Record<BugId, string>;
  finaleTitle: string;
  finaleText: string;
  release: string;
  released: string;
  dismiss: string;
}

export interface Terminal {
  open: string;
  key: string;
  aria: string;
  title: string;
  close: string;
  inputAria: string;
  prompt: string;
  welcome: string;
  /** Shown when its code cannot be loaded. */
  loadFailed: string;
  /** What `help` lists. */
  help: { command: string; text: string }[];
  /** {theme} is the new theme's name. */
  theme: string;
  themeDark: string;
  themeLight: string;
  allBugsSquashed: string;
  coffee: string;
  sudo: string;
  sudoCoffee: string;
  coffeeCup: string;
  /** {command} is what was typed. */
  unknown: string;
}

/** Playful extras that are not part of the story. */
export interface Extras {
  bugs: BugHunt;
  terminal: Terminal;
  /** Tab titles while the visitor is on another tab. */
  awayTitle: string;
  awayTitleNoBugs: string;
}

export interface SiteContent {
  meta: Meta;
  person: Person;
  notFound: NotFound;
  chapters: ChapterNames;
  labels: Labels;
  hero: Hero;
  about: About;
  value: Value;
  projects: Project[];
  process: Process;
  build: Build;
  toolbox: Toolbox;
  contact: Contact;
  extras: Extras;
}

export const site: SiteContent = {
  meta: {
    url: "https://jeromemisa.jcmd.online",
    title: "Jerome Misa | Frontend and Fullstack Developer",
    description: "Jerome Misa is a frontend and fullstack developer in Calamba City, Philippines. He builds dashboards, websites and integrations from an empty repo to production.",
    preview: {
      src: "/images/link-preview.jpg",
      alt: "Jerome Misa, Frontend and Fullstack Developer, next to his portrait and logo on a starry dark background",
    },
  },

  person: {
    name: "Jerome Misa",
    givenName: "Jerome",
    familyName: "Misa",
    description: "Frontend and fullstack developer at Phoenix Evolution, based in Calamba City, Philippines. He graduated in June 2026 with a BS in Information Technology from San Sebastian College – Recoletos, Canlubang.",
    image: "/images/jerome-misa-960.webp",
    jobTitle: "Frontend and Fullstack Developer",
    employer: "Phoenix Evolution",
    school: "San Sebastian College – Recoletos, Canlubang",
    city: "Calamba City",
    country: "PH",
    profiles: ["LinkedIn", "GitHub"],
  },

  notFound: {
    metaTitle: "Page not found | Jerome Misa",
    title: "This page has a bug",
    text: "Or it never existed. Either way, there is nothing to see here.",
    link: "Go to the home page",
  },

  chapters: {
    about: "About me",
    value: "What I do",
    process: "How I work",
    build: "This site",
    toolbox: "Toolbox",
    contact: "Contact",
  },

  labels: {
    skip: "Skip to content",
    logoAria: "Jerome Misa, back to the top",
    fullName: "Jerome Misa",
    menu: "Menu",
    menuAria: "Open the chapter menu",
    menuKey: "Ctrl K",
    menuKeyApple: "⌘K",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    headerCta: "Contact",
    paletteAria: "Chapter menu",
    palettePlaceholder: "Jump to a chapter or run an action",
    paletteInputAria: "Search chapters and actions",
    paletteHint: "Arrow keys to move, Enter to go, Esc to close",
    menuStart: "Start",
    menuChapter: "Chapter",
    menuAction: "Action",
    menuCopyEmail: "Copy email address",
    menuOpenLink: "Open",
    menuSwitchTheme: "Switch light or dark theme",
    menuOpenTerminal: "Open terminal",
    menuNoResults: "Nothing matches. Try “contact” or “theme”.",
    emailCopied: "Email address copied",
    projectFor: "For",
    projectStack: "What it’s built with",
    chapterDotsAria: "Chapters",
    footerChapters: "Chapters",
    footerLinks: "Get in touch",
    footerPlace: "Calamba City, Philippines",
    footerTime: "local time",
    backToTop: "Back to top",
    footer: "© {year} Jerome Misa. Built with Claude and Claude Code.",
  },

  hero: {
    lines: ["I’m Jerome Misa.", "I build the software", "a business runs on."],
    intro: "Frontend and fullstack developer at Phoenix Evolution. I take products from an empty repo to production, from dashboards to websites to integrations, and ship them in small, reviewed steps.",
    photo: {
      alt: "Portrait of Jerome Misa",
      badges: ["Next.js", "TypeScript", "AWS", "Claude Code"],
    },
    stats: [
      { value: 80000, suffix: "+", label: "rows in one Excel export" },
      { value: 4, label: "production systems" },
      { value: 4, label: "ad platforms connected" },
    ],
    cue: "Scroll to read the story",
  },

  about: {
    title: "About me",
    since: "2026-06-15",
    statement: "I’m a frontend and fullstack developer from Calamba City, Philippines. I graduated in June 2026 and joined Phoenix Evolution the same month. Since then I’ve worked across four production systems: a payments dashboard, an insurance platform, an ad-conversion API and client reporting. I write things down, I ship in small steps, and when something is wrong I stop and fix it.",
    photos: [
      { file: "graduation-stage", alt: "Jerome on stage in a graduation cap and gown, holding a red San Sebastian College diploma folder" },
      { file: "graduation-seated", alt: "Jerome seated at the graduation ceremony in a black gown and red stole, looking to the side" },
    ],
    timeline: [
      { when: "June 2026", what: "Graduated, BS Information Technology", where: "San Sebastian College – Recoletos, Canlubang" },
      { when: "June 2026", what: "Joined Phoenix Evolution", where: "Frontend and fullstack developer" },
      { when: "Today", what: "{months} months in, four production systems", where: "Based in Calamba City, Philippines" },
    ],
  },

  value: {
    title: "What I can do for your business",
    intro: "Most of my work sits where a business makes or measures money: payments, sales, marketing and reporting.",
    items: [
      { title: "Build it from zero", text: "Dashboards and web apps, from project setup to the last screen, ready for real users." },
      { title: "Move it without breaking it", text: "Migrate and host apps on AWS with staged cutovers and a way back if anything goes wrong." },
      { title: "Make sure no data goes missing", text: "Connect marketing and reporting systems, and catch the quiet bugs that lose conversions or leak data." },
      { title: "Leave it easy to hand over", text: "READMEs, changelogs and open-question logs, so the next person isn’t guessing." },
    ],
  },

  projects: [
    {
      name: "Payments",
      tag: "Fintech",
      clientName: "",
      context: "a payment orchestration company",
      illustration: { type: "dashboard", caption: "The dashboard comes together, then exports every row." },
      title: "A payments dashboard, built from an empty repo",
      body: [
        "Staff needed one place to watch transactions, help customers and pull reports. I built the whole frontend myself: project setup, brand theming, a full component library, secure login and every screen.",
        "It ships as versioned releases, each one tested on staging before it reaches production.",
      ],
      highlights: [
        "Excel exports of 80,000+ transactions, straight from the browser",
        "Role-based access, with sessions that expire safely and tell people why",
        "A changelog for every release, so the team always knows what changed",
      ],
      stack: ["Next.js 16 App Router", "Tailwind CSS v4", "JWT auth with httpOnly cookies", "Role-based routing", "AWS Amplify, staging and production"],
    },
    {
      name: "Insurance",
      tag: "Insurance",
      clientName: "",
      context: "an insurance company",
      illustration: { type: "reskin", caption: "Same layout, three brands. Only the tokens change." },
      title: "An insurance platform, moved and rebuilt",
      body: [
        "I moved a live sales app from Vercel to AWS with a staged cutover and a rollback plan. It shipped as version 2.0 with a new dashboard.",
        "Now I’m building their new public website and ad landing pages on one config-driven front end, so a new brand is a new set of design tokens, not a new codebase.",
      ],
      highlights: [
        "A hosting migration with a way back at every stage",
        "One shared component library for the website and every landing page",
        "Re-skinnable for future brands through design tokens",
      ],
      stack: ["Next.js and React", "TypeScript", "Tailwind CSS", "AWS Amplify", "DNS and SSL cutover"],
    },
    {
      name: "Ad conversions",
      tag: "Marketing",
      clientName: "",
      context: "several marketing clients",
      illustration: { type: "conversions", caption: "One sale reaches four ad platforms. The duplicate doesn’t." },
      title: "Ad conversions that actually arrive",
      body: [
        "A Flask API receives payment events and reports conversions to Google, TikTok, Meta and Bing. My job is making sure every conversion counts.",
        "That means reviewing code for silent failures, like deduplication keys that quietly merge many sales into one, and setting up the cloud infrastructure behind it.",
      ],
      highlights: [
        "Integrations verified end to end across four ad platforms",
        "Code reviews that find costly bugs before they waste ad spend",
        "AWS infrastructure set up and documented, including private databases",
      ],
      stack: ["Python and Flask", "Google Ads, Meta, TikTok and Bing APIs", "AWS EC2", "AWS RDS", "WSL2 local test environments"],
    },
    {
      name: "Reporting",
      tag: "Data",
      clientName: "",
      context: "reporting clients on a shared platform",
      illustration: { type: "reporting", caption: "One shared table becomes separate, locked views per client." },
      title: "Reporting where each client sees only their own numbers",
      body: [
        "I onboarded clients onto a shared Metabase instance, with each one isolated from the others at the database level.",
        "I checked the row-level security before each client went live, and held the next onboarding until it was right.",
      ],
      highlights: [
        "Client data isolated with row-level security",
        "Isolation checked before each client goes live",
      ],
      stack: ["Metabase", "Aurora PostgreSQL", "Row-level security", "Caddy reverse proxy"],
    },
  ],

  process: {
    title: "How I ship: AI-assisted, human-reviewed",
    intro: "I use Claude throughout my work, so things move faster. Every change still goes through me before it goes anywhere.",
    outro: "The result is faster delivery, and a history anyone can follow.",
    steps: [
      { title: "Plan with Claude", text: "Architecture, edge cases and the order of work, settled in conversation before any code." },
      { title: "Split it small", text: "Each task becomes a few short steps that are easy to review." },
      { title: "Build with Claude Code", text: "Implementation in VS Code, one step at a time." },
      { title: "Review and commit", text: "I read every change, test it, and commit it with a clear message." },
      { title: "One pull request per task", text: "Pushed to the task branch, reviewed by the team, merged when it’s right." },
    ],
  },

  build: {
    title: "This site, before and after",
    intro: "My first portfolio was plain HTML, CSS and JavaScript, made while I was a student. I rebuilt it with the same process I use at work. Drag the handle to compare them.",
    compare: {
      before: { label: "Before", alt: "The first version: my name in wide letters, a short introduction and my portrait on a dark starry page" },
      after: { label: "After", alt: "This site in its dark theme: the headline “I’m Jerome Misa. I build the software a business runs on.” and my portrait" },
      aria: "Compare the first version with this site",
      position: "{percent}% before",
    },
    steps: [
      { title: "First version", text: "HTML, CSS and JavaScript, launched in 2026." },
      { title: "Prototype", text: "The story and motion, worked out with Claude before any real code." },
      { title: "Rebuild", text: "Next.js and TypeScript, one small reviewed step at a time." },
      { title: "Launch", text: "Tested, documented and deployed automatically." },
    ],
    results: [
      { value: 100, label: "SEO in Lighthouse" },
      { value: 100, label: "best practices in Lighthouse" },
      { value: 0, label: "animation libraries" },
    ],
    links: [
      { label: "See the code", href: "https://github.com/long4sure/my-webdev-portfolio", external: true },
      { label: "Read the changelog", href: "https://github.com/long4sure/my-webdev-portfolio/blob/main/CHANGELOG.md", external: true },
    ],
  },

  toolbox: {
    title: "Toolbox",
    intro: "What I reach for day to day.",
    groups: [
      { name: "Frontend", items: ["Next.js", "React", "JavaScript", "TypeScript", "Tailwind CSS", "HTML", "CSS", "Bootstrap"] },
      { name: "Backend and data", items: ["Python", "Flask", "Aurora PostgreSQL", "Metabase", "PHP", "REST APIs", "MySQL", "MariaDB"] },
      { name: "Cloud", items: ["AWS Amplify", "AWS EC2", "AWS RDS"] },
      { name: "Workflow", items: ["Claude", "Claude Code", "VS Code", "Bitbucket", "Postman", "WSL2", "Git", "GitHub"], ai: ["Claude", "Claude Code"] },
    ],
  },

  contact: {
    title: "Got something to build?",
    text: "Have a question about my work, or something you want to talk through? Send me a message.",
    details: [
      { text: "jeromemisa2020@gmail.com", href: "mailto:jeromemisa2020@gmail.com" },
      { text: "+63 961 497 5156", href: "tel:+639614975156" },
    ],
    links: [
      { label: "Email me", href: "mailto:jeromemisa2020@gmail.com", primary: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/jerome-misa-16a555398/", external: true },
      { label: "GitHub", href: "https://github.com/long4sure", external: true },
      { label: "Download my CV", href: "https://drive.google.com/file/d/1S9NKXRCo9_BPJKUCw-F2o93Kf7qMlbwp/view?usp=sharing", external: true },
    ],
    form: {
      endpoint: "https://formspree.io/f/mpqnlggl",
      aria: "Send a message",
      fields: [
        { name: "name", type: "text", label: "Your Name *", placeholder: "Juan dela Cruz", required: true, autoComplete: "name", requiredMessage: "Please enter your name." },
        { name: "email", type: "email", label: "Email Address *", placeholder: "you@example.com", required: true, autoComplete: "email", requiredMessage: "Please enter your email address.", invalidMessage: "Please enter a valid email address." },
        { name: "subject", type: "text", label: "Subject", placeholder: "What is it about?", required: false },
        { name: "message", type: "textarea", label: "Message *", placeholder: "Tell me a bit about yourself and what you'd like to discuss…", required: true, requiredMessage: "Please write a message." },
      ],
      submit: "Send Message →",
      submitting: "Sending...",
      status: {
        sending: "Sending message, please wait...",
        success: "Message sent successfully! Thank you.",
        incomplete: "Please fill in all required fields.",
        failed: "There was a problem submitting your form.",
        offline: "Network error. Please check your connection and try again.",
      },
    },
  },

  extras: {
    bugs: {
      progress: "{count} of {total} bugs squashed",
      hints: {
        about: "One was last seen where my timeline ends.",
        value: "One is resting under the things I can do for your business.",
        conversions: "One followed the ads and stopped just before that project begins.",
        toolbox: "One crawled out from under the tools.",
        contact: "One is waiting below the contact form.",
      },
      finaleTitle: "Senior Bug Squasher",
      finaleText: "The site is now 100% bug free. Probably.",
      release: "Release the bugs again",
      released: "The bugs are back",
      dismiss: "Close",
    },
    terminal: {
      open: "Open terminal",
      key: "`",
      aria: "Terminal",
      title: "jerome@portfolio",
      close: "Close",
      inputAria: "Type a command",
      prompt: "$",
      welcome: "Welcome. Type “help” to see what you can do here.",
      loadFailed: "The terminal could not load. Please try again.",
      help: [
        { command: "help", text: "Show this list" },
        { command: "whoami", text: "Who built this site" },
        { command: "skills", text: "What I work with" },
        { command: "projects", text: "What I have built" },
        { command: "contact", text: "How to reach me" },
        { command: "theme", text: "Switch between light and dark" },
        { command: "bugs", text: "Bug hunt progress, and a hint" },
        { command: "coffee", text: "Ask for coffee" },
        { command: "clear", text: "Clear the screen" },
        { command: "exit", text: "Close the terminal" },
      ],
      theme: "Switched to the {theme} theme.",
      themeDark: "dark",
      themeLight: "light",
      allBugsSquashed: "No bugs left. You found them all.",
      coffee: "I can’t just make you coffee. That needs “sudo make coffee”.",
      sudo: "Nice try. You are not in the sudoers file, and this incident will be reported to my coffee mug.",
      sudoCoffee: "Well, since you asked properly. Here you go.",
      coffeeCup: "    ( (\n     ) )\n  .______.\n  |      |]\n  \\      /\n   `----'",
      unknown: "I don’t know “{command}” yet. Try “help”.",
    },
    awayTitle: "Come back, there are bugs to squash",
    awayTitleNoBugs: "Come back, the site misses you",
  },
};
