# Put AI to work on your wells

A self-paced course that teaches AI to a busy Well, Reservoir and Facilities Management lead. Seven missions, about three and a half hours in total. It runs in the browser on a phone or a laptop.

All well data in this course is made up.

## Put it online with GitHub Pages

1. On GitHub, open the repository's **Settings**, then **Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
3. After a minute or two the page shows the address of the course.

On a free GitHub plan, Pages needs a public repository. A Pages site can be opened by anyone who has the address, even when the repository is private.

To publish a change, commit it and run `git push`. The site updates by itself.

## Try it on your computer

Open `index.html` in a browser. There is nothing to install or build.

## Change it

| To change | Edit |
| --- | --- |
| Any text, prompt or time | `js/content.js` |
| The well data in the exercises | `js/wells.js` |
| How an exercise works | `js/steps.js` |
| The look | `css/style.css` and `js/art.js` |
| Sample and example files | `files/` |

The numbers in `js/wells.js`, `js/content.js` and `files/` must match. If you change a well, change all three.

## Good to know

- Progress is saved in the learner's browser. "Move to another device" gives a code that carries it over.
- The course has no live AI inside it. Exercises use answers written in advance and say so. The real practice is in Claude, with the sample files.
- Claude's plans and button names change. Check missions 1, 6 and 7 from time to time.
- Fonts are Hanken Grotesk and Rokkitt, under the licences in `fonts/`.
