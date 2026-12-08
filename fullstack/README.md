# SMS website (full-stack, Node.js)

A complete website with a **backend**: real page addresses (good for Google), an **admin panel** to edit pages, a **contact form that stores messages**, sitemap.xml and robots.txt. No packages to install: it uses only what Node.js already includes.

## Run it on your computer
1. Install Node.js 18 or newer (nodejs.org).
2. Open a terminal in this folder and run:
   - Windows (PowerShell): `$env:ADMIN_PASSWORD="choose-a-password"; node server.js`
   - Mac/Linux: `ADMIN_PASSWORD=choose-a-password node server.js`
3. Open http://localhost:3000 (site) and http://localhost:3000/admin (admin).

## What is where
- `server.js` - the whole backend (pages, admin, contact API, sitemap)
- `data/pages.json` - all page content (edited through /admin)
- `data/site.json` - menus, footer, shop address, email, builder credit
- `data/messages.json` - contact messages (also visible in /admin/messages)
- `public/` - style.css, app.js, images

## The admin panel (/admin)
- **Pages:** edit title, description (for Google) and the HTML content of any page.
- **+ New page:** create a page and add it to the main menu or footer in one step.
- **Messages:** read and delete contact-form messages.
- **Menus:** edit menus, footer and site settings.
Every save keeps a backup copy next to the data file (`.bak`).

## Put it online
Any Node.js host works: Render, Railway, Fly.io, a VPS, or Docker (a Dockerfile is included).
1. Upload this folder (or connect a Git repository).
2. Start command: `node server.js`.
3. Set the environment variables from `.env.example`: **ADMIN_PASSWORD**, **SESSION_SECRET**, **SITE_URL** (for example https://www.smscolor.com).
4. **Keep the `data/` folder on persistent storage** (a disk/volume), or edits and messages are lost when the host restarts.
5. Serve it over HTTPS (all the hosts above do this for you) and point the domain to it.

## Contact messages by email
Messages are stored and shown in /admin/messages. To also get an email, set `CONTACT_WEBHOOK` to a Zapier, Make or Formspree address, or add an SMTP library such as nodemailer to `server.js`.

## Before launch
- Confirm the five testimonials on the home page are real and approved (edit them in /admin > Home).
- Have the Privacy Policy and Terms of Use pages reviewed by a legal adviser.
- Replace placeholder images with final images (`public/assets/`, and in the page HTML).
- Fonts load from Google Fonts. For stricter EU privacy, host the Outfit and Fraunces fonts yourself.

## Limits
Page content is edited as HTML (a simple text box, not a visual editor). The admin has one shared password. For many editors, a visual editor or user accounts, use the WordPress version instead.
