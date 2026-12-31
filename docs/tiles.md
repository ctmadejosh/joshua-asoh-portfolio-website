# Animated pictures on cards

Every project and case study card has a picture that tells its story: the Igbo greeting changes through the day, the old Metro Testing page is wiped away by the new one. The four headline figures on the home page have small ones too.

## How they behave

- A picture plays once, in about four seconds, when it scrolls into view. Then it rests.
- With a mouse, moving across it scrubs through the story in either direction.
- Hovering over the rest of the card, or reaching it with the keyboard, plays it again.
- With reduced motion or Data Saver, visitors see the still picture from `public/thumbs/`. So does anyone whose browser can't load the animation.

## How they work

Each scene in `src/components/tiles/scenes.tsx` is a drawing that takes one number, `t`, from 0 (start) to 1 (finished). `useStory.ts` moves that number, by the clock or by the pointer. `Tile.tsx` downloads the scenes when the first card gets near the screen, so they don't slow the page's first load.

## The stacks on the home page

"More work" and "Made in my own time" are stacks of cards (`src/components/site/CardDeck.tsx`, filled in by `HomeDecks.tsx`). Swipe or drag the top card, or use the arrows. A new project or case study joins its stack by itself. A picture in a stack plays when its card reaches the top.

## Add one

1. Make the still picture: see `scripts/thumbnails.mjs`.
2. Write a scene in `scenes.tsx` on a 1200 x 675 board, and add it to `scenes` under the project's `thumbnail` name.
3. Check it at `t` = 0, 0.5 and 1. The end should make sense as a still.
4. Real screenshots go in `public/thumbs/live/`. Never use screens that belong to an employer or show private data; draw those instead.
