# Metro Testing Service website

Case study: [juasoh.com/work/metro-testing-website](https://juasoh.com/work/metro-testing-website). The code belongs to the business and is private.

**Status, December 2026:** built and tested, not yet launched on metrotestingct.com.

## The 60-second version

> It's a **static site** with a small **Cloudflare Worker** in front. There's no database, no form and no sign-in, so there's nothing personal to store. The Worker forwards old Weebly links, adds security headers and answers a health check. The calendar reminder is made entirely in the visitor's browser.

```mermaid
flowchart LR
  S[Pages and shared parts] --> B[Build script] --> H[HTML files]
  V[Visitor] --> W[Worker: old links, security headers] --> H
  V --> R[Calendar reminder, made in the browser]
```

## The calendar reminder

The page turns an exam date and time into a standard `.ics` file with the address, what to bring, and two alarms: 15 hours and 90 minutes before. It uses the visitor's local time with no time zone attached, so every calendar app reads it as "9 AM here". Nothing is sent anywhere.

## Design system

Fonts, layout, menus, cards and buttons live in one shared stylesheet, the same design as [vnscaregivers.com](https://vnscaregivers.com). A second file holds Metro's colors, dark mode and the few parts only it needs. Pages never repeat the shared parts.

## Tests

- Every old Weebly address must land on a page that exists.
- Every response must carry the security headers.
- Each page opens in a real browser at computer and phone sizes, in light and dark mode, with no errors and no sideways scrolling.
- The downloaded calendar file is opened and checked.

## Shipping changes

A pull request gets its own preview. After a release, the live site is checked, and the previous version goes back if it isn't answering. Until launch, every page asks search engines not to list it.

## Trade-offs

Test takers book with their exam's sponsor, not with Metro, so I left out booking and forms. That keeps the site simple and private.
