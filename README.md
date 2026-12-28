# Himel Paul, portfolio

Live at [himelpaul.github.io](https://himelpaul.github.io).

A small site in plain HTML, CSS and JavaScript. There is nothing to install or build.

© 2026 Himel Paul. All rights reserved. This is my personal site, not a template. You are welcome to read it and learn from it, but please don't republish the design or code, also not with your own name, photo and projects in it. If I have given you permission, keep the notices in the files and show "Design by Himel. All rights reserved." with a link to [himelpaul.github.io](https://himelpaul.github.io). The details, and the parts that belong to others, are in [LICENSE](LICENSE). The notes below are for my own editing.

## Edit it

Open the folder in VS Code and edit:

- `index.html` for the words, links and order of the cards
- `css/style.css` for colours, type and spacing (light and dark colours are at the top)
- `js/cards.js` for the section buttons, the card that turns over, the dealing, the time and dark mode
- `js/landing.js` for the skills around the name and photo
- `js/about.js` for the four drawn stories under "How I work" in About
- `js/chat.js` for the sample chats on the mental health card
- `js/robot.js` for the line-following robot in Education
- `js/demos.js` for the small working pieces inside the cards
- `assets/` for the CV, font and icon

To preview, use the Live Server extension, or run `python3 -m http.server` and open the address it prints.

## Your photo

`assets/himel.webp` is a cut-out with a clear background. The circle behind it is `.disc` in `css/style.css`, coloured by `--blank`. To use another photo, save it with a clear background, about 900 by 1000 pixels, under the same name.

## Icons

The logos in `assets/icons/` come from [Devicon](https://devicon.dev) under the MIT License (see `LICENSE.txt` there), and `chatgpt`, `claude`, `claudecode`, `gemini` and `muse` from [Lobe Icons](https://github.com/lobehub/lobe-icons), also under the MIT License (see `LICENSE-lobe-icons.txt` there). They belong to their owners and only show what I work with. The company logos in `assets/companies/` belong to those companies, and the ones in `assets/schools/` to the university, college and school.

## The contact form

GitHub Pages can't send mail, so the form uses [Web3Forms](https://web3forms.com). Its free plan takes 250 messages a month.

The access key is in `index.html`, in `data-key`. It is meant to be public, because it can only send mail to the address it was made for. To use another inbox, make a new key on web3forms.com and replace it.

If a message can't be sent, the form says so and offers the visitor's own email app. "Sent" shows only after Web3Forms confirms it.

## Add a social link

There are two places in `index.html`, both marked with a comment: the back of the profile card, and the Contact section. Copy the LinkedIn entry in each and change the address and the name.

## Add a skill

In `index.html`, find `id="skills"` and copy one line. `data-at` holds the ids of the jobs and projects where it was used, with a space between them. Skills that share one are joined by a line, so only list places where it was really used. The order of the list is the order around the photo, clockwise from the left. Their places are worked out for every screen size, so there is nothing else to set.

## Add a job

Copy an `<article>` in the Work section, then add a line for it in `id="career"`. `--from` and `--to` count months from October 2025.

## If the site moves

On any address other than its own, the page makes sure the line at the bottom says "Design by Himel", with a link here. The code is at the top of `js/cards.js`. If I move to my own domain, I add it to `own` there.

## How it works

The page opens on your name with the profile card between the two words. Scrolling draws the skills into the photo, moves the card to its place on the left and brings in the About cards. Each section is a hand of cards: opening one deals its cards out from the profile card, or from the buttons at the bottom on a phone. The section buttons stand on a strip in the page's own colour, so cards end below them. Cards further down come up once as you reach them. In Work, each job card stays in place while the next one slides over it. On a phone or in a short window, where a card and the button under it don't fit together, the job cards scroll as usual. The left and right arrow keys move between sections. Visitors who ask their device for less motion get the same cards with no movement, and with JavaScript off every section shows on one page.

The font is DM Sans, under the SIL Open Font License.
