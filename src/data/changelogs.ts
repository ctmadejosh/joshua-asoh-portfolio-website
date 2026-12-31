/**
 * What changed on each project, newest first, in plain English. Shown at
 * /projects/changelog, on each project's card, and on its case study.
 *
 * Every merged pull request gets an entry (small ones can share one), so add
 * one here whenever a project changes. This file is public: leave out names,
 * private addresses and security details, and leave out projects that aren't
 * on /projects. See docs/changelogs.md.
 */
export type ChangeKind = "New" | "Improved" | "Fixed" | "Behind the scenes";

export const CHANGE_KINDS: { kind: ChangeKind; meaning: string }[] = [
  { kind: "New", meaning: "Something you couldn't do or see before" },
  { kind: "Improved", meaning: "Something that was there and got better" },
  { kind: "Fixed", meaning: "Something that was broken" },
  { kind: "Behind the scenes", meaning: "Testing, safety and upkeep you won't notice" },
];

export type Change = {
  /** The day it was merged or released in Connecticut (YYYY-MM-DD). */
  date: string;
  kind: ChangeKind;
  title: string;
  /** One or two sentences: what's different, and why it matters. */
  note: string;
  /** Pull request numbers in the project's repository. Linked only when `repo` is set. */
  prs?: number[];
};

export type Changelog = {
  /** The project's `thumbnail` name in projects.ts, which is also its case study's slug if it has one. */
  slug: string;
  /** Public repository, as owner/name. Leave it out when the code is private. */
  repo?: string;
  /** Where the entries come from, when it isn't public pull requests. */
  source?: string;
  changes: Change[];
};

const PRIVATE_SOURCE = "Written from the project's own change history. The code is private, so the entries don't link to it.";
const NOTES_SOURCE = "This project isn't in a public repository yet, so only changes with a recorded date are listed.";

export const changelogs: Changelog[] = [
  {
    slug: "this-website",
    repo: "ctmadejosh/joshua-asoh-portfolio-website",
    changes: [
      { date: "2026-12-31", kind: "Fixed", title: "Setup script for the visitor numbers", note: "The script that lets my admin page read Google Analytics stopped partway. It used a name Google considers too short, and it didn't wait for a new project to be ready.", prs: [83] },
      { date: "2026-12-31", kind: "Behind the scenes", title: "Stricter safety rules", note: "I tightened who and what can change the site's servers, added a limit on how many messages one sender can submit, and updated the tools that build the site.", prs: [81] },
      { date: "2026-12-31", kind: "New", title: "Pictures that move, and all my projects on the home page", note: "Every project and case study has an animated picture that shows what it does. With a mouse, move across one to play it back and forth.", prs: [77] },
      { date: "2026-12-31", kind: "New", title: "A New Year opening, seasonal themes and What's new", note: "The home page counts down to 2027 with fireworks, changes with the season, and shows what I've been working on lately.", prs: [76] },
      { date: "2026-12-31", kind: "New", title: "Visitor numbers you can see", note: "The bottom of each page and some project cards show how many people visited in the last 28 days. They're totals only, and my own visits aren't counted.", prs: [75] },
      { date: "2026-12-31", kind: "New", title: "Explainer videos for three more case studies", note: "Mụta Igbo, VNS Caregivers and Metro Testing Service each got a 30-second narrated video, with plain English and technical versions.", prs: [69] },
      { date: "2026-12-31", kind: "New", title: "Maps you can zoom and click", note: "The case studies for this website, the social planner and Mụta Igbo each have an interactive map, drawn by a free tool called Driftwood. Click any part to see what depends on it, or follow a request step by step.", prs: [73] },
      { date: "2026-12-31", kind: "New", title: "A changelog for each project", note: "You're looking at it. Each project now has a list of what changed and when, in plain English.", prs: [68, 74] },
      { date: "2026-12-31", kind: "New", title: "Cookie notice", note: "A small message on your first visit links to the privacy page and lets you turn off the cookies that count visits.", prs: [72] },
      { date: "2026-12-31", kind: "New", title: "Privacy page", note: "It says what this site collects, how long it's kept, and how to ask for it to be deleted. New contact messages now delete themselves after 12 months.", prs: [71] },
      { date: "2026-12-31", kind: "New", title: "How the social planner connects accounts", note: "Its case study has an interactive diagram, and explains how an account is linked without sharing its password.", prs: [65] },
      { date: "2026-12-31", kind: "New", title: "Drop-down menus", note: "The main menu opens to show what's inside each section, in plain words. My admin sign-in is back at the top of the page.", prs: [66] },
      { date: "2026-12-31", kind: "New", title: "Visitor report on my private admin page", note: "I can see how many people visit, and which pages they read, without leaving the site. Only I can open it.", prs: [67] },
      { date: "2026-12-31", kind: "New", title: "Three case studies, and documentation for every project", note: "Mụta Igbo, VNS Caregivers and Metro Testing Service each got a full write-up. Every project card now has a picture and a link to its code or to how it works.", prs: [63] },
      { date: "2026-12-31", kind: "Fixed", title: "Short videos now play on iPhone", note: "Safari wouldn't start them because of the way the files were sent. They now go through a small program that sends them the way Safari expects.", prs: [61] },
      { date: "2026-12-31", kind: "Improved", title: "Clearer cancellation terms for website plans", note: "The websites page now says what it costs to cancel in the first 12 months.", prs: [55] },
      { date: "2026-12-31", kind: "Behind the scenes", title: "Routine updates", note: "Newer versions of the tools that build, check and deploy the site.", prs: [38, 43, 48, 64] },
      { date: "2026-12-30", kind: "New", title: "A private list of all my sites", note: "My admin page has a Sites tab with every site I run, its visitors, and whether it should be shown publicly.", prs: [62] },
      { date: "2026-12-30", kind: "New", title: "A map of how this site works", note: "The case study about this website has an interactive diagram. Pick something, like sending me a message, and it lights up each step. It has plain and technical labels.", prs: [60] },
      { date: "2026-12-30", kind: "Improved", title: "Home page opens in plain English, with the video first", note: "Technical wording moved behind a switch, the video moved to the top, and text no longer covers my photo.", prs: [59] },
      { date: "2026-12-30", kind: "New", title: "Case studies for Josh's Edits and the social planner", note: "Each one has a short overview video and a longer technical one, with captions.", prs: [58] },
      { date: "2026-12-30", kind: "New", title: "30-second explainer videos", note: "The home page and each case study got a short narrated video, with plain English and technical versions. The site's full design is now written down too.", prs: [57] },
      { date: "2026-12-26", kind: "New", title: "Seasonal greeting, coding page and keyboard shortcuts", note: "The home page marks a few holidays, a new page draws a year of my public code activity, and pressing ? lists the shortcuts.", prs: [56] },
      { date: "2026-12-26", kind: "New", title: "Before and after: Metro Testing Service", note: "The websites page shows the old and new versions of the test center's home page side by side.", prs: [54] },
      { date: "2026-12-26", kind: "Improved", title: "Shorter menu, a resume page and my first post", note: "I went through the whole site and fixed what I found. The menu now sticks to career pages, the resume has its own page, and the browser gets stricter safety rules.", prs: [50] },
      { date: "2026-12-25", kind: "Improved", title: "Simpler pricing for websites", note: "One-time prices were replaced by a setup fee plus a monthly fee, with a list of what the monthly fee covers.", prs: [53] },
      { date: "2026-12-23", kind: "Improved", title: "Sales pitches stay out of my email", note: "Contact form messages that look like cold sales pitches are saved and marked, but no longer emailed to me. Real messages arrive as before.", prs: [52] },
      { date: "2026-12-09", kind: "Improved", title: "Better use of wide screens", note: "On large monitors the pages spread out instead of sitting in a narrow column.", prs: [49] },
      { date: "2026-12-03", kind: "New", title: "A \"Next\" link at the bottom of main pages", note: "There's always an obvious page to read after the one you're on.", prs: [47] },
      { date: "2026-12-03", kind: "New", title: "Notes page and feed", note: "Everything I've written is in one list, and you can follow it in a feed reader.", prs: [46] },
      { date: "2026-12-03", kind: "Improved", title: "Live and Beta labels on projects", note: "Project cards say whether a project is running today, and can link to more than one place.", prs: [45] },
      { date: "2026-11-30", kind: "New", title: "Websites for small businesses", note: "A page with packages, how it works, and a form to ask for a quote.", prs: [42] },
      { date: "2026-11-27", kind: "New", title: "VNS Caregivers added to Projects", note: "My parents' home care agency site joined the project list.", prs: [41] },
      { date: "2026-11-15", kind: "Improved", title: "Status and admin sign-in in the menu", note: "Both were hard to find. The menu also stopped running off the side on tablets.", prs: [39] },
      { date: "2026-11-15", kind: "New", title: "Live status page, and automatic checks on every change", note: "Anyone can see whether the site and its services are working. Each change is now tested in a real browser before it goes live.", prs: [19, 27] },
      { date: "2026-11-15", kind: "Behind the scenes", title: "Removed code the site never used", note: "34 unused packages and an old second copy of the site are gone, so there's less to keep safe and up to date.", prs: [26, 35] },
      { date: "2026-11-15", kind: "Behind the scenes", title: "Routine updates", note: "Newer versions of the tools that build and check the site.", prs: [20, 21, 22, 28, 29, 33] },
      { date: "2026-11-14", kind: "New", title: "A private inbox for contact form messages", note: "I can read, answer and delete messages on a page only I can open. Signing in takes a password and a code from my phone.", prs: [16, 17] },
      { date: "2026-11-14", kind: "New", title: "Running costs on the admin page", note: "It shows what the site's cloud services cost this month and what the month should come to. It also has a place for visitor numbers.", prs: [18] },
      { date: "2026-11-14", kind: "New", title: "My own contact form service", note: "Messages are now handled by a small system I built on Amazon's cloud instead of an outside form service.", prs: [13, 15] },
      { date: "2026-11-14", kind: "Behind the scenes", title: "Visitor counting turned on", note: "Google Analytics started counting visits to the live site.", prs: [14] },
      { date: "2026-11-13", kind: "New", title: "Photo gallery on the About page", note: "Nine photos from school, internships and work, each with a caption.", prs: [12] },
      { date: "2026-11-13", kind: "Fixed", title: "New versions go live again, and the contact form works", note: "A change at the hosting company had stopped every update from publishing. The old contact form had never sent a message. The About page and an updated resume arrived at the same time.", prs: [11] },
      { date: "2026-11-13", kind: "Improved", title: "Easier to find by name", note: "The home page now tells search engines clearly whose site it is, and can let some of them know when pages change.", prs: [10] },
      { date: "2026-11-12", kind: "Improved", title: "New picture when a link is shared", note: "Links sent by text or posted online show a card that matches the site, with a different one for each case study.", prs: [9] },
      { date: "2026-11-12", kind: "New", title: "The site became several pages, with case studies", note: "One long page turned into separate pages for work, projects, experience and contact, with search built in.", prs: [8] },
      { date: "2026-11-12", kind: "Behind the scenes", title: "Written plans for the redesign", note: "Two proposals set out the pages, the case studies and the rules for which numbers I can claim.", prs: [5, 6] },
      { date: "2026-11-12", kind: "Improved", title: "New look", note: "New colors and fonts, a home page that acts out how software gets shipped, and real projects in place of the placeholders.", prs: [4] },
      { date: "2025-08-04", kind: "Improved", title: "New description", note: "A small wording change.", prs: [2] },
      { date: "2025-07-20", kind: "New", title: "Projects section", note: "The first version of the site got a list of projects and the start of a contact form.", prs: [1] },
    ],
  },
  {
    slug: "social-planner",
    source: PRIVATE_SOURCE,
    changes: [
      { date: "2026-12-31", kind: "Behind the scenes", title: "Built for more than one person", note: "Each person can have their own private planner, with their own posts, stats and connected accounts. New people will sign in with Google and wait for my approval. That sign-in isn't switched on yet.", prs: [3] },
      { date: "2026-12-31", kind: "New", title: "Support for a second sign-in step", note: "The planner can ask for a code from an authenticator app as well as a password.", prs: [2] },
      { date: "2026-12-31", kind: "New", title: "Visitor counts for the public link page", note: "I can see how many people open my page of links. The planner itself stays off limits to Google.", prs: [1] },
      { date: "2026-12-30", kind: "Behind the scenes", title: "A full guide to the code", note: "The design and the code are explained step by step, so I can walk someone through how it works." },
      { date: "2026-12-30", kind: "New", title: "First version", note: "Write a post once, schedule it for four networks, and see stats and messages in one place. It was tested against pretend networks, not real accounts." },
    ],
  },
  {
    slug: "muta-igbo",
    source: NOTES_SOURCE,
    changes: [
      { date: "2026-12-31", kind: "Improved", title: "Easier to find", note: "Search engines can now list the app, and it's linked from this site." },
    ],
  },
  {
    slug: "vns-caregivers-website",
    source: PRIVATE_SOURCE,
    changes: [
      { date: "2026-12-28", kind: "Improved", title: "Staff are greeted by name", note: "The staff and admin pages say who's signed in, so it's clear whose account is open.", prs: [33] },
      { date: "2026-12-28", kind: "Fixed", title: "Sign out really signs you out", note: "The sign out button now ends the whole session, and the next person is asked for their own email.", prs: [32] },
      { date: "2026-12-28", kind: "Behind the scenes", title: "The business owns its hosting", note: "Updates now publish to the owners' own account instead of mine. Daily backups are kept for 60 days.", prs: [31] },
      { date: "2026-12-25", kind: "Behind the scenes", title: "Weekly update checks", note: "The tools behind the site are checked for new versions every week instead of every month.", prs: [30] },
      { date: "2026-12-12", kind: "Fixed", title: "Backup test handles the new help tickets", note: "Each night's backup is test-loaded to prove it works. That test tripped on the new ticket history, so backups now save things in the right order.", prs: [28] },
      { date: "2026-12-11", kind: "New", title: "IT help tickets", note: "A request for help is now Open, In progress or Resolved, and the person who asked gets an email each time it changes.", prs: [27] },
      { date: "2026-12-11", kind: "Improved", title: "Service wording under the logo", note: "Every page now says \"Solely For Non-Medical Services Only\" just below the logo.", prs: [26] },
      { date: "2026-12-04", kind: "Fixed", title: "No more \"Not secure\" warning", note: "Typing the address without https now takes visitors to the secure version of the site.", prs: [25] },
      { date: "2026-12-03", kind: "Improved", title: "Much shorter job application", note: "Applying online went from twelve sections to three. The rest is filled in at the office.", prs: [24] },
      { date: "2026-12-03", kind: "Behind the scenes", title: "Nightly backups that prove they work", note: "Office records are copied every night, and each copy is loaded into an empty database to make sure it can be restored.", prs: [20] },
      { date: "2026-12-03", kind: "Behind the scenes", title: "The site reports its own problems", note: "A burst of errors sends an email alert, and visitors see a friendly page with the office phone number instead of a technical one.", prs: [19] },
      { date: "2026-12-02", kind: "Behind the scenes", title: "Automatic tests before every release", note: "Pages are opened on a computer and a phone, the forms are tried, and pictures show what changed.", prs: [18] },
      { date: "2026-12-02", kind: "New", title: "Search in the staff area", note: "Staff can type a word like \"tax\" to find the right form instead of scrolling through all of them.", prs: [16] },
      { date: "2026-12-02", kind: "Behind the scenes", title: "Support for a robot check on forms", note: "The contact and job forms can show an \"are you a robot?\" check, with no picture puzzles.", prs: [15] },
      { date: "2026-11-30", kind: "Improved", title: "A proper picture when the link is shared", note: "Texting the address now shows a card with the logo, the phone number and what the agency does.", prs: [14] },
      { date: "2026-11-30", kind: "Improved", title: "Spam stays out of the office inbox", note: "Messages that look like spam are saved with the reason but not emailed, so a real one caught by mistake can still be found.", prs: [13] },
      { date: "2026-11-28", kind: "New", title: "Printable checklists and electronic signatures", note: "New hires can sign five documents on a screen using a private link that expires.", prs: [12] },
      { date: "2026-11-28", kind: "New", title: "Permissions for each person", note: "Each person in the office can be allowed to view, add, edit or delete in each area.", prs: [11] },
      { date: "2026-11-27", kind: "Behind the scenes", title: "Private preview of every change", note: "Each change gets its own test copy of the site first, and goes live by itself once it's approved.", prs: [10] },
      { date: "2026-11-27", kind: "New", title: "Office portal", note: "New hire checklists, a list of job candidates, payroll dates read from the schedule PDF, and a form to ask for IT help. Staff sign in with their email.", prs: [7, 8, 9] },
      { date: "2026-11-27", kind: "New", title: "Live on vnscaregivers.com", note: "The new site replaced the old one at the same address, with a plain-English privacy policy and a page list for search engines.", prs: [5, 6] },
      { date: "2026-11-27", kind: "New", title: "Contact form and online job application", note: "Both are saved before they're emailed, so a message isn't lost if the email fails.", prs: [4] },
      { date: "2026-11-27", kind: "New", title: "Caregiver portal and staff area", note: "Everything caregivers and staff used on the old site has a new home. Staff documents now sit behind a password.", prs: [3] },
      { date: "2026-11-15", kind: "Improved", title: "Bigger menus and easier-to-read text", note: "Menus open into panels with short descriptions, and faint labels were darkened.", prs: [2] },
      { date: "2026-11-15", kind: "New", title: "The redesign", note: "A new site built for older readers, with large text and the phone number on every screen.", prs: [1] },
    ],
  },
  {
    slug: "metro-testing-website",
    source: PRIVATE_SOURCE,
    changes: [
      { date: "2026-12-25", kind: "Behind the scenes", title: "Weekly update checks", note: "The tools behind the site are checked for new versions every week instead of every month.", prs: [12] },
      { date: "2026-12-03", kind: "Behind the scenes", title: "Health check and a friendlier error page", note: "A monitor can check that the site is up. If something breaks, visitors see the phone number instead of a technical message.", prs: [7, 10] },
      { date: "2026-12-02", kind: "Behind the scenes", title: "Automatic tests before every release", note: "Every page is opened on a computer and a phone. If a release fails its check, the previous version comes back by itself.", prs: [5, 6] },
      { date: "2026-12-02", kind: "Improved", title: "New design, shared with VNS Caregivers", note: "Both family businesses now use the same page parts, with Metro's own colors and logo. Seven menu links became four.", prs: [4] },
      { date: "2026-12-02", kind: "New", title: "Common questions, test-day guide and calendar reminders", note: "I compared the site with seven similar ones and filled the gaps: 20 plain answers, a step-by-step guide to the day, and a button that adds your exam to your calendar.", prs: [2] },
      { date: "2026-11-30", kind: "New", title: "First version of the new site", note: "Real photos of the center, one clear set of hours, and directions. Links to the old pages will still work.", prs: [1] },
    ],
  },
  {
    slug: "agentflow",
    source: NOTES_SOURCE,
    changes: [
      { date: "2026-12-09", kind: "New", title: "The core engine", note: "It sends each request to the right AI agent, runs bigger jobs as steps, and carries on with a partial answer when one service fails. 74 tests cover it." },
    ],
  },
  {
    slug: "rosewood-rounds",
    source: NOTES_SOURCE,
    changes: [
      { date: "2026-12-04", kind: "New", title: "Exam-style questions, a notebook and saved progress", note: "Added after a player's feedback: 27 questions in the style of the nursing license exam, a \"Why?\" on every answer, practice from your own class notes, and saving as you play." },
      { date: "2026-12-03", kind: "New", title: "First version", note: "A small town to walk around, patients to visit, and a handoff to give after each one." },
    ],
  },
  {
    slug: "ai-tools",
    repo: "ctmadejosh/ai-tools",
    changes: [
      { date: "2026-12-31", kind: "New", title: "A guide for keeping changelogs", note: "Whenever one of my projects changes, it gets a plain-English entry like this one.", prs: [4] },
      { date: "2026-12-31", kind: "New", title: "Seven guides for building and showing a site", note: "They cover case studies, pictures, documentation, plain wording, short videos, diagrams and visitor counts, so each new site follows the same steps.", prs: [3] },
      { date: "2026-08-24", kind: "New", title: "First version", note: "Instructions and small tools that help AI assistants work safely on my code: scanning a project, writing docs, adding tests and preparing a release." },
    ],
  },
];

export const CHANGELOG_PATH = "/projects/changelog";

export const getChangelog = (slug: string | undefined) => changelogs.find((log) => log.slug === slug);

/** Each project's latest addition (or improvement, if nothing was added), newest first. For the home page. */
export const latestNews = (count: number) =>
  changelogs
    .flatMap(({ slug, changes }) => {
      const change = changes.find((c) => c.kind === "New") ?? changes.find((c) => c.kind === "Improved");
      return change ? [{ slug, change }] : [];
    })
    .sort((a, b) => b.change.date.localeCompare(a.change.date))
    .slice(0, count);

/** "2026-12" -> "December 2026". */
export const formatMonth = (month: string) =>
  new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", timeZone: "UTC" });

/** "2026-12-31" -> "Dec 31, 2026". */
export const formatChangeDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
