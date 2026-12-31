# Project documentation

How each project on [juasoh.com](https://juasoh.com) works: what it's for, where data goes, what's stored, and the trade-offs. Every case study and project card links here or to its own public code.

| Project | Code | Read this |
|---|---|---|
| This website | [Public](../../README.md) | [Architecture](../ARCHITECTURE.md), [AWS backend](../aws/contact-backend.md) |
| Social planner | Private for now | [social-planner.md](social-planner.md) |
| Josh's Edits | Private for now | [video-editing-workflow.md](video-editing-workflow.md) |
| Mụta Igbo | Not published yet | [muta-igbo.md](muta-igbo.md) |
| Rosewood Rounds | [Public](https://github.com/ctmadejosh/rosewood-rounds) | [rosewood-rounds.md](rosewood-rounds.md) |
| AgentFlow | Not published yet | [agentflow.md](agentflow.md) |
| VNS Caregivers website | Private, belongs to the business | [vns-caregivers-website.md](vns-caregivers-website.md) |
| Metro Testing Service website | Private, belongs to the business | [metro-testing-website.md](metro-testing-website.md) |

Work for The Hartford and earlier internships isn't here, because that code and documentation belong to those companies.

**Adding one:** copy the shape of an existing page, leave out anything private (addresses that aren't already on the site, account names, other people's details), then link it from `src/data/work.ts` or `src/data/projects.ts`, and make its card picture with `scripts/thumbnails.mjs`. `e2e/evidence.spec.ts` fails if a project has no link, a linked page is missing, or there is no thumbnail.
