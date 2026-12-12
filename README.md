# Mohil Patel’s portfolio

The homepage is a static site with a Blueprint illustration. Run `npm install` and `npm start`, then open `http://localhost:8080`. You can also use any static HTTP server from the repository root. The browser loads ES modules, so opening the HTML directly from disk will disable the interactive features.

## Editing the site

- `index.html` contains the copy, roles, project archive and contact form. All sections remain readable without JavaScript.
- `css/variables.css` defines the palette and motion timing. The remaining stylesheets are grouped by section.
- `js/launchpad.js` draws the three stages on a 640 × 560 canvas. `js/reveal.js` handles playback, reduced motion and pausing when the illustration leaves the viewport. `img/launchpad.webp` is the static final frame.
- `js/nav.js` switches the visible experience panels. Native disclosure controls expand each project.
- `js/contact-form.js` enhances the HTML form with validation, submission feedback and recovery. The existing Formspree endpoint lives in the form action. A real submission sends a message.

No build step is required. The site uses relative asset paths and keeps the custom domain in `CNAME`.
