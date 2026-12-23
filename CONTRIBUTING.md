# Make a style of your own

New styles are very welcome. Each one here is one craft, taken seriously: its materials, its colours, the way its lines
are made. If you can say in one short sentence what yours is made of, you are halfway there.

## What a style is

1. **Sheets of paint**: small square pictures that repeat without a seam. Most styles have a `sea`, a `land` and a
   `green`. You can paint them with the tools in [`source/paint`](source/paint) (Python, NumPy, OpenCV), or make them in
   any drawing program. 768 × 768 pixels is a good size. Name them `your-style.sea.png` and so on.
2. **Pens and inks**: one entry in [`source/looks.mjs`](source/looks.mjs) says which sheet goes where, and what the
   coasts, streets and names look like. The parts it is put together from are in [`source/kit.mjs`](source/kit.mjs).
3. **A place on the shelf**: a line in [`source/shelf.mjs`](source/shelf.mjs) with a city that suits it and four of its
   colours.

## Try it

```sh
npm install                             # only sharp, which puts the sheets together
npm run paint                           # paints every sheet into ./painted
npm run build
npm start                               # then open http://localhost:5390
npm test
```

## What we look for

- **You can read the land at a glance.** A busy sea has to step back: `sea: { deep, by, blur }` makes it deeper and
  softer, and `deeper()` lifts the coast.
- **The names stay easy to read** on land, on water and over a wood, on a small phone too.
- **Everything is yours to give.** Your own drawings, or something in the public domain. No pictures from other maps.
- **India's boundaries as India officially recognises them.** This is the same in every style, the tests check it, and it
  is not something a style can change. Other borders in dispute are left out.
- **The credits stay.**

Then open a pull request with a picture of it. Tell us how you made it, we would love to know.
