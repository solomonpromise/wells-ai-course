# Put AI to work on your wells

A self-paced course that teaches AI to a busy Well, Reservoir and Facilities Management lead. Seven missions, about four and a half hours in total, and optional extras. It runs in the browser on a phone or a laptop.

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
| Any exercise, prompt or time | `js/content.js` |
| The explanations, hints, words and common questions | `js/guide.js` |
| The practice copy of Claude's screen | `js/claude-screen.js` |
| The Tutor panel | `js/tutor.js` |
| The well data in the exercises | `js/wells.js` |
| How an exercise works | `js/steps.js` |
| The look | `css/style.css` and `js/art.js` |
| The drawings in the explanations | `js/drawings.js` |
| Sample and example files | `files/` |

The numbers in `js/wells.js`, `js/content.js` and `files/` must match. If you change a well, change all three.

## Tutors

The **Tutor** button opens two helpers:

- **Course guide.** Prepared explanations, hints and answers. No AI, so it always works.
- **AI tutor.** A chat that runs on a free AI model at Groq. When it can't be reached, the course guide answers instead.

A page on GitHub can't keep an API key secret, so the key sits in a small free helper on Cloudflare. Its code is `worker/index.js` and its settings are `wrangler.jsonc`. To set it up:

1. Create a free key at https://console.groq.com/keys.
2. In the Cloudflare dashboard, open **Workers & Pages**, create an application, import this repository and deploy it.
3. Open the new Worker, then **Settings**, **Variables and Secrets**, **Add**. Choose the type **Secret**, name it `GROQ_API_KEY`, paste the key and choose **Deploy**.
4. Put the Worker's address in `TUTOR_URL` in `js/tutor-config.js`, then push.

Never put the key in this repository. The helper only answers the address in `ALLOWED_ORIGINS` in `wrangler.jsonc`, so change that if the course moves. Groq's free plan has daily limits, and models are replaced from time to time. If the tutor stops answering, check the model names in the same file against https://console.groq.com/docs/models.

## Good to know

- Progress is saved in the learner's browser. "Move to another device" gives a code that carries it over.
- Apart from the AI tutor, exercises use answers written in advance and say so. The real practice is in Claude, with the sample files.
- Each step explains the idea first. A step title in `js/content.js` must match its title in `js/guide.js`.
- Claude's plans and button names change. Check missions 1, 6 and 7 and the optional extras from time to time. Last checked in December 2026.
- Progress is stored by mission and step number. Add new steps at the end of a mission, so saved progress still fits.
- After a change, raise the number after `?v=` in `index.html`, so browsers don't keep an old copy.
- Fonts are Hanken Grotesk and Rokkitt, under the licences in `fonts/`.
