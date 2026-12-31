/**
 * What changed on each project, newest first, in plain English, with how it
 * works and what was traded off folded underneath. Shown at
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
  /** How it works and why it was built that way, for engineers. Folded away under the note. */
  tech?: string;
  /** What this choice gave up, or what was turned down. Only what's on record: never invent a reason. */
  tradeoff?: string;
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
      {
        date: "2026-12-31", kind: "Improved", title: "A home page that shows you the way", note: "It's far shorter, and it asks what brings you here. Pick an answer and you get a four-stop route through the site, with a link to the next stop at the end of each page. My work and projects are now stacks of cards you swipe through.", prs: [85],
        tech: "The route you're on is kept in memory, so nothing is saved in your browser. The card stack uses pointer events, so touch and mouse share the same code.",
        tradeoff: "The headline results moved from the home page to Work, so a first visit sees fewer numbers. Reloading a page ends the route.",
      },
      {
        date: "2026-12-31", kind: "Fixed", title: "Out-of-date numbers", note: "I checked every figure that can be checked and corrected the ones that had fallen behind, such as how many tests this site and the social planner have.",
      },
      { date: "2026-12-31", kind: "Fixed", title: "Setup script for the visitor numbers", note: "The script that lets my admin page read Google Analytics stopped partway. It used a name Google considers too short, and it didn't wait for a new project to be ready.", prs: [83], tech: "Google refuses identity pool names under four characters and takes a minute or two to recognise a new project, so those steps now retry.", tradeoff: "A run that can never succeed now takes up to two minutes to give up." },
      {
        date: "2026-12-31", kind: "Improved", title: "Rosewood Rounds links to its code", note: "Its project card now links to the game's public code and shows a real screenshot of a patient case instead of a drawing.", prs: [70],
        tech: "The card's links gain a GitHub source link. The thumbnail is now a 1280x800 screenshot of a patient case, framed by npm run thumbs like the other screenshot cards.",
        tradeoff: "A screenshot shows the real game but has to be retaken when the case screen changes. The old drawing never went out of date.",
      },
      {
        date: "2026-12-31", kind: "Improved", title: "The reasoning behind each change", note: "Most changelog entries now open to show how the change works and what I gave up for it. Six case studies and the AgentFlow post say the same about their biggest choices.", prs: [78],
        tech: "Two optional fields on each entry, shown with the browser's own details element, so they open without any JavaScript.",
        tradeoff: "The notes stay folded so the page still reads in plain English, which means engineers have to click. One button opens them all. Older entries only have a note where the reasoning was written down at the time.",
      },
      { date: "2026-12-31", kind: "Behind the scenes", title: "Stricter safety rules", note: "I tightened who and what can change the site's servers, added a limit on how many messages one sender can submit, and updated the tools that build the site.", prs: [81] },
      {
        date: "2026-12-31", kind: "New", title: "Pictures that move, and all my projects on the home page", note: "Every project and case study has an animated picture that shows what it does. With a mouse, move across one to play it back and forth.", prs: [77],
        tech: "Each picture is a drawing that takes one number, from 0 (start) to 1 (finished). A clock or your pointer moves that number, so the same drawing can play by itself or be moved both ways.",
        tradeoff: "Every new project now needs a hand-drawn scene as well as a still picture. Phones play the animation but can't scrub it, because a finger moving there means scrolling.",
      },
      {
        date: "2026-12-31", kind: "New", title: "A New Year opening, seasonal themes and What's new", note: "The home page counts down to 2027 with fireworks, changes with the season, and shows what I've been working on lately.", prs: [76],
        tech: "The fireworks and the seasonal backdrop are drawn on a canvas, in two small files that load after the page is ready. The numbers are sampled from the site's own font.",
        tradeoff: "For a few days a year, a first visit starts with something other than the introduction. That's why it lifts by itself after 7.5 seconds, or as soon as you scroll, click or press Escape.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Visitor numbers you can see", note: "The bottom of each page and some project cards show how many people visited in the last 28 days. They're totals only, and my own visits aren't counted.", prs: [75],
        tech: "Once an hour, a Lambda reads 28-day totals from Google Analytics and copies only the public ones to a separate DynamoDB table. The public API route can read that table and nothing else, so it can't reach my private list of sites.",
        tradeoff: "Numbers can be about an hour old, a small site shows nothing until it reaches 10 visitors, and people who block analytics aren't counted. It's also one more table and an hourly job to look after.",
      },
      { date: "2026-12-31", kind: "New", title: "Explainer videos for three more case studies", note: "Mụta Igbo, VNS Caregivers and Metro Testing Service each got a 30-second narrated video, with plain English and technical versions.", prs: [69] },
      {
        date: "2026-12-31", kind: "New", title: "Maps you can zoom and click", note: "The case studies for this website, the social planner and Mụta Igbo each have an interactive map, drawn by a free tool called Driftwood. Click any part to see what depends on it, or follow a request step by step.", prs: [73],
        tech: "Driftwood runs first in every build, so the maps are redrawn on each deploy and nothing generated is saved in the repo. Its inline script is moved into a file, so the site's Content-Security-Policy didn't have to be loosened.",
        tradeoff: "Each system is described by hand. A test catches this site's main AWS parts going out of date, but it doesn't check the arrows, and nothing reads the live AWS account.",
      },
      {
        date: "2026-12-31", kind: "New", title: "A changelog for each project", note: "You're looking at it. Each project now has a list of what changed and when, in plain English.", prs: [68, 74],
        tech: "The entries are typed data in the repo, pre-rendered with the rest of the site. Tests check their order and that no pull request is listed twice.",
        tradeoff: "Building them from pull request titles would never miss one, but it would read like developer notes. Writing them by hand means one can be forgotten, so the docs have a command that lists merged pull requests to compare.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Cookie notice", note: "A small message on your first visit links to the privacy page and lets you turn off the cookies that count visits.", prs: [72],
        tech: "Turning cookies off stops Google Analytics, deletes the cookies it set, and keeps its script from loading on the next visit.",
        tradeoff: "Cookies stay on until you turn them off. I get fuller visitor numbers that way, but asking first would be the more private choice.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Privacy page", note: "It says what this site collects, how long it's kept, and how to ask for it to be deleted. New contact messages now delete themselves after 12 months.", prs: [71],
        tech: "Each new message is saved with an expiry time, and DynamoDB deletes it after that (its time-to-live feature).",
        tradeoff: "There's no clean-up job to run or break, but DynamoDB removes expired items within a few days, not at the exact minute. Messages saved before this change have no expiry.",
      },
      { date: "2026-12-31", kind: "New", title: "How the social planner connects accounts", note: "Its case study has an interactive diagram, and explains how an account is linked without sharing its password.", prs: [65] },
      {
        date: "2026-12-31", kind: "New", title: "Drop-down menus", note: "The main menu opens to show what's inside each section, in plain words. My admin sign-in is back at the top of the page.", prs: [66],
        tech: "Each label is still a link, with a separate arrow button that opens the panel by keyboard or touch. On a mouse it opens after a short pause and stays open while the pointer crosses into it.",
        tradeoff: "The menu's words are a separate list from the pages, so they can be plainer but could fall behind. A test follows every link and fails if a case study is missing.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Visitor report on my private admin page", note: "I can see how many people visit, and which pages they read, without leaving the site. Only I can open it.", prs: [67],
        tech: "It's a Google Data Studio report in a frame. Google checks who is asking before it shows any data, and the site's security policy allows frames only from the addresses it needs.",
        tradeoff: "Embedding means no charts to build and no visitor data stored here. The catch is that some browsers block Google's sign-in inside a frame, so there's also a button that opens the report directly.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Three case studies, and documentation for every project", note: "Mụta Igbo, VNS Caregivers and Metro Testing Service each got a full write-up. Every project card now has a picture and a link to its code or to how it works.", prs: [63],
        tech: "A test fails if a project has no GitHub link, a linked document doesn't exist, or a picture is missing.",
        tradeoff: "Some of the code has to stay private, so those projects link to a public document instead. You can check the reasoning there, but not the code itself.",
      },
      {
        date: "2026-12-31", kind: "Fixed", title: "Short videos now play on iPhone", note: "Safari wouldn't start them because of the way the files were sent. They now go through a small program that sends them the way Safari expects.", prs: [61],
        tech: "Safari only plays a video if the server can send it in pieces (byte-range requests), and Cloudflare's static hosting didn't. A small Worker now answers those requests for the video folders.",
        tradeoff: "Video requests now count toward the Workers request limit. Everything else is still served as plain files, so only the videos pay that cost.",
      },
      { date: "2026-12-31", kind: "Improved", title: "Clearer cancellation terms for website plans", note: "The websites page now says what it costs to cancel in the first 12 months.", prs: [55] },
      { date: "2026-12-31", kind: "Behind the scenes", title: "Routine updates", note: "Newer versions of the tools that build, check and deploy the site.", prs: [38, 43, 48, 64] },
      {
        date: "2026-12-30", kind: "New", title: "A private list of all my sites", note: "My admin page has a Sites tab with every site I run, its visitors, and whether it should be shown publicly.", prs: [62],
        tech: "This repo and the site's JavaScript are public, so the list lives in DynamoDB and is only sent after I sign in. Google Analytics is read through Workload Identity Federation, so there's no Google key to store.",
        tradeoff: "Visitor numbers are cached for 15 minutes. They can be slightly old, but opening the page doesn't ask Google for a new report every time.",
      },
      {
        date: "2026-12-30", kind: "New", title: "A map of how this site works", note: "The case study about this website has an interactive diagram. Pick something, like sending me a message, and it lights up each step. It has plain and technical labels.", prs: [60],
        tech: "One set of boxes has two sets of labels, so the plain and technical versions can't drift apart. Phones get their own drawing, and it needed no new packages.",
        tradeoff: "It's drawn from a list I keep by hand, so it has to be updated when the system changes. A test only checks that every label fits its box.",
      },
      {
        date: "2026-12-30", kind: "Improved", title: "Home page opens in plain English, with the video first", note: "Technical wording moved behind a switch, the video moved to the top, and text no longer covers my photo.", prs: [59],
        tech: "The photo and the role text now sit in separate grid cells. A test checks that nothing covers the photo at six screen widths, from 320 to 2560 pixels.",
        tradeoff: "Engineers need one click to reach the technical version, and part of it is no longer in the HTML that's sent first. I chose that because technical wording up front can put first-time visitors off.",
      },
      {
        date: "2026-12-30", kind: "New", title: "Case studies for Josh's Edits and the social planner", note: "Each one has a short overview video and a longer technical one, with captions.", prs: [58],
        tech: "The finished videos are saved in the repo, so building the site needs no video tools. They're served by the site's first Worker, because Safari needs a server that can send a video in pieces.",
        tradeoff: "The site now has a little server code to look after, where before it was only files.",
      },
      {
        date: "2026-12-30", kind: "New", title: "30-second explainer videos", note: "The home page and each case study got a short narrated video, with plain English and technical versions. The site's full design is now written down too.", prs: [57],
        tech: "A script narrates, films and encodes each video, using a voice model that runs on the computer making it. A video only downloads when you press play, and a test fails if the words change but the video wasn't made again.",
        tradeoff: "Making them ahead of time added 16 MB to the repo. A computer voice means I can change a line and re-render, but it isn't my own voice.",
      },
      {
        date: "2026-12-26", kind: "New", title: "Seasonal greeting, coding page and keyboard shortcuts", note: "The home page marks a few holidays, a new page draws a year of my public code activity, and pressing ? lists the shortcuts.", prs: [56],
        tech: "Code activity is counted during the build from GitHub's public search. The greeting appears after the page loads, because it depends on the date where you are.",
        tradeoff: "The chart is only as fresh as the last deploy, but the page never waits on GitHub. If GitHub is down during a build, the last saved numbers are used.",
      },
      { date: "2026-12-26", kind: "New", title: "Before and after: Metro Testing Service", note: "The websites page shows the old and new versions of the test center's home page side by side.", prs: [54] },
      {
        date: "2026-12-26", kind: "Improved", title: "Shorter menu, a resume page and my first post", note: "I went through the whole site and fixed what I found. The menu now sticks to career pages, the resume has its own page, and the browser gets stricter safety rules.", prs: [50],
        tech: "A Content-Security-Policy lists exactly what the browser may load. The build works out the hash of the one inline script, so editing it can't silently break the page.",
        tradeoff: "The policy blocks right away instead of only reporting, so a forgotten address would break something. A browser test runs the main pages under the real policy to catch that first.",
      },
      { date: "2026-12-25", kind: "Improved", title: "Simpler pricing for websites", note: "One-time prices were replaced by a setup fee plus a monthly fee, with a list of what the monthly fee covers.", prs: [53] },
      {
        date: "2026-12-23", kind: "Improved", title: "Sales pitches stay out of my email", note: "Contact form messages that look like cold sales pitches are saved and marked, but no longer emailed to me. Real messages arrive as before.", prs: [52],
        tech: "Each message gets points for sales phrases, extra links, or being sent within three seconds of the form appearing. Two points marks it as likely spam.",
        tradeoff: "Simple rules are easy to test and explain, but a clever pitch can get through and a real message can be marked by mistake. That's why marked messages are saved, not deleted.",
      },
      {
        date: "2026-12-09", kind: "Improved", title: "Better use of wide screens", note: "On large monitors the pages spread out instead of sitting in a narrow column.", prs: [49],
        tech: "Every page takes its width from one CSS variable that steps up at two screen sizes.",
        tradeoff: "Paragraphs keep their old maximum width, so some space stays empty. Lines that stretch across a big monitor are harder to read.",
      },
      { date: "2026-12-03", kind: "New", title: "A \"Next\" link at the bottom of main pages", note: "There's always an obvious page to read after the one you're on.", prs: [47] },
      {
        date: "2026-12-03", kind: "New", title: "Notes page and feed", note: "Everything I've written is in one list, and you can follow it in a feed reader.", prs: [46],
        tech: "The page and the RSS feed are built from the same list, so they can't disagree.",
      },
      { date: "2026-12-03", kind: "Improved", title: "Live and Beta labels on projects", note: "Project cards say whether a project is running today, and can link to more than one place.", prs: [45] },
      {
        date: "2026-11-30", kind: "New", title: "Websites for small businesses", note: "A page with packages, how it works, and a form to ask for a quote.", prs: [42],
        tech: "The quote form sends to the contact service I already had, with the business name, package and timeline folded into the message.",
        tradeoff: "That meant no new server code to run, but the answers arrive as one block of text, not as separate fields I could sort.",
      },
      { date: "2026-11-27", kind: "New", title: "VNS Caregivers added to Projects", note: "My parents' home care agency site joined the project list.", prs: [41] },
      {
        date: "2026-11-15", kind: "Improved", title: "Status and admin sign-in in the menu", note: "Both were hard to find. The menu also stopped running off the side on tablets.", prs: [39],
        tech: "Whether I'm signed in is read after the page loads, so every visitor gets the same pre-built HTML.",
        tradeoff: "The sign-in link is in plain sight. The protection is the password and the code from my phone, not hiding the link.",
      },
      {
        date: "2026-11-15", kind: "New", title: "Live status page, and automatic checks on every change", note: "Anyone can see whether the site and its services are working. Each change is now tested in a real browser before it goes live.", prs: [19, 27],
        tech: "A scheduled AWS Lambda checks the site and its API every five minutes and emails me after two failures in a row. In the browser tests, AWS and GitHub are faked.",
        tradeoff: "Waiting for a second failure avoids false alarms but means I hear a few minutes later. Faking outside services keeps the tests steady, but it can't prove the real ones behave the same way.",
      },
      {
        date: "2026-11-15", kind: "Behind the scenes", title: "Removed code the site never used", note: "34 unused packages and an old second copy of the site are gone, so there's less to keep safe and up to date.", prs: [26, 35],
        tech: "Packages the site depends on went from 47 to 13. All 46 browser tests passed unchanged.",
        tradeoff: "The site didn't get any faster, because the build was already leaving that code out. The gain is less to update and fewer packages that could have a security problem.",
      },
      { date: "2026-11-15", kind: "Behind the scenes", title: "Routine updates", note: "Newer versions of the tools that build and check the site.", prs: [20, 21, 22, 28, 29, 33] },
      {
        date: "2026-11-14", kind: "New", title: "A private inbox for contact form messages", note: "I can read, answer and delete messages on a page only I can open. Signing in takes a password and a code from my phone.", prs: [16, 17],
        tech: "Sign-in uses Amazon Cognito with an authenticator code and PKCE. Reading and deleting run in a separate Lambda, so the public form's code can only add messages.",
        tradeoff: "Amazon's hosted sign-in page means this site never handles my password, but I control less of how that page looks. Sign-ins last an hour, so I sign in more often.",
      },
      {
        date: "2026-11-14", kind: "New", title: "Running costs on the admin page", note: "It shows what the site's cloud services cost this month and what the month should come to. It also has a place for visitor numbers.", prs: [18],
        tech: "The figures come from CloudWatch billing metrics and AWS Budgets, cached for 15 minutes.",
        tradeoff: "Amazon's Cost Explorer API charges a cent per request and these sources are free. In exchange, the numbers are estimates and not the final bill.",
      },
      {
        date: "2026-11-14", kind: "New", title: "My own contact form service", note: "Messages are now handled by a small system I built on Amazon's cloud instead of an outside form service.", prs: [13, 15],
        tech: "API Gateway passes each message to a Python Lambda, which saves it to DynamoDB and then emails it with SES. Terraform defines all of it, and GitHub deploys it without storing any AWS keys.",
        tradeoff: "I left out a queue: saving first already protects the message, and there are only a few a month. With more traffic I'd put SQS between saving and emailing, so failed emails retry themselves.",
      },
      { date: "2026-11-14", kind: "Behind the scenes", title: "Visitor counting turned on", note: "Google Analytics started counting visits to the live site.", prs: [14] },
      {
        date: "2026-11-13", kind: "New", title: "Photo gallery on the About page", note: "Nine photos from school, internships and work, each with a caption.", prs: [12],
        tech: "Photos load as you scroll to them, and the viewer works with the arrow keys and Escape.",
        tradeoff: "The photos came from my LinkedIn, which serves them at up to 800 pixels wide. They load quickly but aren't full resolution.",
      },
      {
        date: "2026-11-13", kind: "Fixed", title: "New versions go live again, and the contact form works", note: "A change at the hosting company had stopped every update from publishing. The old contact form had never sent a message. The About page and an updated resume arrived at the same time.", prs: [11],
        tech: "The host moved to a newer Bun that couldn't read the old binary lockfile, so I replaced it with the text version at exactly the same package versions. The form had been set up with the wrong template ID.",
        tradeoff: "When sending fails, the form opens your own email app with the message filled in. That's an extra step for you, but the message isn't lost.",
      },
      {
        date: "2026-11-13", kind: "Improved", title: "Easier to find by name", note: "The home page now tells search engines clearly whose site it is, and can let some of them know when pages change.", prs: [10],
        tech: "The main heading in the page's code is now my name, and structured data says who the site is about. A script tells Bing which pages changed, using IndexNow.",
        tradeoff: "Google doesn't take part in IndexNow, so it still finds changes on its own schedule.",
      },
      {
        date: "2026-11-12", kind: "Improved", title: "New picture when a link is shared", note: "Links sent by text or posted online show a card that matches the site, with a different one for each case study.", prs: [9],
        tech: "Each file name carries a version number, because iMessage remembers a preview by its address and would keep showing the old one.",
        tradeoff: "The version has to be raised by hand whenever the picture changes.",
      },
      {
        date: "2026-11-12", kind: "New", title: "The site became several pages, with case studies", note: "One long page turned into separate pages for work, projects, experience and contact, with search built in.", prs: [8],
        tech: "Every page is turned into finished HTML during the build, then React takes over in the browser. Search engines and link previews see the real content.",
        tradeoff: "The content only changes when I deploy, so building pages per visit would add cost and ways to fail for the same result. The catch is that even a small wording change needs a new deploy.",
      },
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
      {
        date: "2026-12-31", kind: "Behind the scenes", title: "Built for more than one person", note: "Each person can have their own private planner, with their own posts, stats and connected accounts. New people will sign in with Google and wait for my approval. That sign-in isn't switched on yet.", prs: [3],
        tech: "Every row has an owner, and every query takes the person from their signed cookie. A test signs in as a friend, tries my records' IDs, and checks that none of my data changed.",
        tradeoff: "A separate copy for each person would keep their data further apart, but would need setting up every time. Sharing one planner also means one background sync job a minute for everyone, so it suits a few people, not hundreds.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Support for a second sign-in step", note: "The planner can ask for a code from an authenticator app as well as a password.", prs: [2],
        tech: "Each code works once, wrong tries are limited, and the secret is stored encrypted. The planner draws the QR code itself, so the secret isn't sent to another service.",
        tradeoff: "It adds a step to signing in, and a lost phone would lock me out. Eight one-time backup codes cover that.",
      },
      {
        date: "2026-12-31", kind: "New", title: "Visitor counts for the public link page", note: "I can see how many people open my page of links. The planner itself stays off limits to Google.", prs: [1],
        tech: "The link page has its own content policy that allows Google Analytics. The planner and its sign-in page keep the stricter one, which blocks it.",
        tradeoff: "That's two policies to keep up to date instead of one, so the private side stays closed. A test checks the tag is on the link page only.",
      },
      { date: "2026-12-30", kind: "Behind the scenes", title: "A full guide to the code", note: "The design and the code are explained step by step, so I can walk someone through how it works." },
      {
        date: "2026-12-30", kind: "New", title: "First version", note: "Write a post once, schedule it for four networks, and see stats and messages in one place. It was tested against pretend networks, not real accounts.",
        tech: "One Cloudflare Worker serves the page, and a timer wakes it every minute to publish. A database table is the queue, and a lock on each row stops two runs from sending the same post.",
        tradeoff: "If a network doesn't answer, the post might or might not be live. It's marked unsure and never resent on its own, because I'd rather fix a missed post than explain a duplicate.",
      },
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
      {
        date: "2026-12-03", kind: "Improved", title: "Much shorter job application", note: "Applying online went from twelve sections to three. The rest is filled in at the office.", prs: [24],
        tech: "The online form doesn't ask for Social Security or bank details.",
        tradeoff: "The office has more to collect in person, but there's less for an applicant to give up on and less sensitive information sent through the website.",
      },
      {
        date: "2026-12-03", kind: "Behind the scenes", title: "Nightly backups that prove they work", note: "Office records are copied every night, and each copy is loaded into an empty database to make sure it can be restored.", prs: [20],
        tech: "The database is copied to separate file storage, then loaded into a practice database.",
        tradeoff: "Test-loading every copy is more work than just saving it, but a backup nobody has restored is only a hope.",
      },
      { date: "2026-12-03", kind: "Behind the scenes", title: "The site reports its own problems", note: "A burst of errors sends an email alert, and visitors see a friendly page with the office phone number instead of a technical one.", prs: [19] },
      {
        date: "2026-12-02", kind: "Behind the scenes", title: "Automatic tests before every release", note: "Pages are opened on a computer and a phone, the forms are tried, and pictures show what changed.", prs: [18],
        tech: "Tests run the server code against a real SQLite database, and a release is blocked if they cover less than 90% of it. If the live site doesn't answer after a release, the previous version goes back.",
        tradeoff: "Automatic releases may only add to the database, never remove. Old columns can pile up, but a release can't delete the office's records.",
      },
      { date: "2026-12-02", kind: "New", title: "Search in the staff area", note: "Staff can type a word like \"tax\" to find the right form instead of scrolling through all of them.", prs: [16] },
      { date: "2026-12-02", kind: "Behind the scenes", title: "Support for a robot check on forms", note: "The contact and job forms can show an \"are you a robot?\" check, with no picture puzzles.", prs: [15] },
      { date: "2026-11-30", kind: "Improved", title: "A proper picture when the link is shared", note: "Texting the address now shows a card with the logo, the phone number and what the agency does.", prs: [14] },
      {
        date: "2026-11-30", kind: "Improved", title: "Spam stays out of the office inbox", note: "Messages that look like spam are saved with the reason but not emailed, so a real one caught by mistake can still be found.", prs: [13],
        tradeoff: "Nobody is emailed about a real message that's marked by mistake, so someone has to look at the list now and then. That's still better than deleting it.",
      },
      {
        date: "2026-11-28", kind: "New", title: "Printable checklists and electronic signatures", note: "New hires can sign five documents on a screen using a private link that expires.", prs: [12],
        tech: "Each record keeps the signature, the time, and a fingerprint of exactly what was signed.",
        tradeoff: "Forms with their own signing rules, such as the I-9, stay on paper. It's less convenient, but it avoids guessing at those rules.",
      },
      {
        date: "2026-11-28", kind: "New", title: "Permissions for each person", note: "Each person in the office can be allowed to view, add, edit or delete in each area.", prs: [11],
        tech: "The server checks permissions on every request. The page only hides what someone can't use.",
        tradeoff: "Setting them per person and per area takes longer than a few fixed roles, but it fits a small office where people cover different jobs.",
      },
      {
        date: "2026-11-27", kind: "Behind the scenes", title: "Private preview of every change", note: "Each change gets its own test copy of the site first, and goes live by itself once it's approved.", prs: [10],
        tech: "Each preview uses its own test database and sends no email, so trying something can't touch real records.",
      },
      {
        date: "2026-11-27", kind: "New", title: "Office portal", note: "New hire checklists, a list of job candidates, payroll dates read from the schedule PDF, and a form to ask for IT help. Staff sign in with their email.", prs: [7, 8, 9],
        tech: "Cloudflare Access handles sign-in, and the site's Worker checks its token on every request.",
        tradeoff: "The public site and the portal share one Worker, so there's one thing to deploy and test. If the portal grew a lot, I'd split it out.",
      },
      {
        date: "2026-11-27", kind: "New", title: "Live on vnscaregivers.com", note: "The new site replaced the old one at the same address, with a plain-English privacy policy and a page list for search engines.", prs: [5, 6],
        tech: "30 old page addresses and 17 old file links forward to their new homes, so bookmarks and search results keep working.",
      },
      {
        date: "2026-11-27", kind: "New", title: "Contact form and online job application", note: "Both are saved before they're emailed, so a message isn't lost if the email fails.", prs: [4],
        tech: "A message is written to the database before the email is sent. If the email fails, an hourly job tries again.",
        tradeoff: "A failed email can arrive up to an hour late, but the message is already safe.",
      },
      { date: "2026-11-27", kind: "New", title: "Caregiver portal and staff area", note: "Everything caregivers and staff used on the old site has a new home. Staff documents now sit behind a password.", prs: [3] },
      { date: "2026-11-15", kind: "Improved", title: "Bigger menus and easier-to-read text", note: "Menus open into panels with short descriptions, and faint labels were darkened.", prs: [2] },
      {
        date: "2026-11-15", kind: "New", title: "The redesign", note: "A new site built for older readers, with large text and the phone number on every screen.", prs: [1],
        tech: "The pages are plain HTML joined by a small build script, with no framework.",
        tradeoff: "Pages are fast and there's little to maintain, but shared parts like the menu need that script to stay in step.",
      },
    ],
  },
  {
    slug: "metro-testing-website",
    source: PRIVATE_SOURCE,
    changes: [
      { date: "2026-12-25", kind: "Behind the scenes", title: "Weekly update checks", note: "The tools behind the site are checked for new versions every week instead of every month.", prs: [12] },
      { date: "2026-12-03", kind: "Behind the scenes", title: "Health check and a friendlier error page", note: "A monitor can check that the site is up. If something breaks, visitors see the phone number instead of a technical message.", prs: [7, 10] },
      {
        date: "2026-12-02", kind: "Behind the scenes", title: "Automatic tests before every release", note: "Every page is opened on a computer and a phone. If a release fails its check, the previous version comes back by itself.", prs: [5, 6],
        tech: "Pages are checked in light and dark mode for errors and sideways scrolling, and every old address must lead to a page that exists.",
      },
      {
        date: "2026-12-02", kind: "Improved", title: "New design, shared with VNS Caregivers", note: "Both family businesses now use the same page parts, with Metro's own colors and logo. Seven menu links became four.", prs: [4],
        tech: "Fonts, layout, menus and buttons live in one shared stylesheet. A second file holds Metro's colors and the few parts only it needs.",
        tradeoff: "The second site took less work because the first had already solved the menus and the phone layout. In return, the two look related.",
      },
      {
        date: "2026-12-02", kind: "New", title: "Common questions, test-day guide and calendar reminders", note: "I compared the site with seven similar ones and filled the gaps: 20 plain answers, a step-by-step guide to the day, and a button that adds your exam to your calendar.", prs: [2],
        tech: "The reminder is a standard calendar file made in your browser, with alerts 15 hours and 90 minutes before. It has no time zone, so 9 AM means 9 AM at the test center.",
        tradeoff: "Nothing about you is collected, which also means the center can't send a reminder or tell you if something changes.",
      },
      {
        date: "2026-11-30", kind: "New", title: "First version of the new site", note: "Real photos of the center, one clear set of hours, and directions. Links to the old pages will still work.", prs: [1],
        tech: "It's static pages with a small Cloudflare Worker that forwards old links and adds security headers.",
        tradeoff: "I left out booking and forms, because people book with their exam's sponsor. The site is simpler and stores nothing personal, but it can't take a booking.",
      },
    ],
  },
  {
    slug: "agentflow",
    source: NOTES_SOURCE,
    changes: [
      {
        date: "2026-12-09", kind: "New", title: "The core engine", note: "It sends each request to the right AI agent, runs bigger jobs as steps, and carries on with a partial answer when one service fails. 74 tests cover it.",
        tech: "Agents are built from a config file, and every decision is published as an event that logs and traces listen to. Errors say whether they're worth retrying: timeouts are, bad input isn't.",
        tradeoff: "I used no agent framework. That's more code to write, but every piece is something I can explain. It runs on a stand-in language model by default, so it needs no API key, but the tests don't show how well a real one would answer.",
      },
    ],
  },
  {
    slug: "rosewood-rounds",
    repo: "ctmadejosh/rosewood-rounds",
    changes: [
      {
        date: "2026-12-31", kind: "New", title: "A live patient monitor, and patients with attitude", note: "Each patient case has a bedside view: a heart monitor and a patient whose breathing, color and face get better or worse with your choices. Patients and people in town now react like real people, grumpy or impatient but never rude past PG.",
        tech: "Each patient has one number from stable to critical. It rises with time and wrong answers, falls with right ones, and drives the vitals, breathing, skin color, face and lines, all drawn on the canvas in bedside.js.",
        tradeoff: "Drawing everything in code keeps the download small and lets the patient change smoothly, but every look is hand-built rather than drawn by an artist.",
      },
      {
        date: "2026-12-31", kind: "Behind the scenes", title: "The code is public", note: "Anyone can read how the game works on GitHub, with a full write-up, a changelog and a picture that shows when the link is shared.",
        tech: "The repo holds the static files the Cloudflare Worker serves, a README, a full architecture write-up, a changelog, and a 1200x630 link preview picture made by a Playwright script.",
        tradeoff: "Anyone can now read the questions and answers. It's a study game, so that was accepted. There's no license yet, so the code can be read but not reused.",
      },
      {
        date: "2026-12-04", kind: "New", title: "Exam-style questions, a notebook and saved progress", note: "Added after a player's feedback: 27 questions in the style of the nursing license exam, a \"Why?\" on every answer, practice from your own class notes, and saving as you play.",
        tech: "Class notes are read in the browser and never uploaded. For full questions, the game writes a prompt to paste into your own AI chat and reads the reply you paste back.",
        tradeoff: "Copy and paste is more steps than a button, but it costs nothing to run and I never see your notes. Progress stays in your browser, so moving to another device means exporting a file.",
      },
      {
        date: "2026-12-03", kind: "New", title: "First version", note: "A small town to walk around, patients to visit, and a handoff to give after each one.",
        tech: "Plain JavaScript on an HTML canvas, served as static files, with no account or database.",
        tradeoff: "Without a game engine the download is small and I control everything, but every feature has to be built by hand.",
      },
    ],
  },
  {
    slug: "ai-tools",
    repo: "ctmadejosh/ai-tools",
    changes: [
      {
        date: "2026-12-31", kind: "New", title: "A guide for keeping my npm package up to date", note: "My details also come as a small package for the command line (npx juasoh). The guide says to update it whenever a project, case study or link on this site changes.", prs: [5],
        tech: "The package copies this site's data when it's released, and doesn't fetch it live.",
        tradeoff: "It works without calling the site, but it's only as fresh as its last release.",
      },
      {
        date: "2026-12-31", kind: "New", title: "A guide for keeping changelogs", note: "Whenever one of my projects changes, it gets a plain-English entry like this one.", prs: [4],
        tradeoff: "It's a written guide, not an automatic check. It works in any repo with no setup, but it only helps if it's followed.",
      },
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
