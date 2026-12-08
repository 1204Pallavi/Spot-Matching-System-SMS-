# Spot Matching System (SMS) – Complete Project

This single package contains all three versions of the website.

| Folder | What it is | Needs |
|---|---|---|
| `fullstack/` | **Main version.** Node.js website + admin panel + contact form storage + sitemap | Node.js 18+ |
| `static-site/` | Plain HTML/CSS/JS version (no backend) | Just a browser |
| `wordpress/` | WordPress theme (`sms-theme/`) + page import file (`sms-pages-import.xml`) | A WordPress site |

## 1. Run the full-stack site (recommended)

1. Install Node.js 18 or newer from https://nodejs.org
2. Open a terminal in the `fullstack` folder.
3. Start it:
   - **Windows (PowerShell):** `$env:ADMIN_PASSWORD="choose-a-password"; node server.js`
   - **Mac / Linux:** `ADMIN_PASSWORD=choose-a-password node server.js`
   - Or double-click / run `start.bat` (Windows) or `./start.sh` (Mac/Linux). The default password in those files is `admin123` – change it.
4. Open:
   - Website: http://localhost:3000
   - Admin panel: http://localhost:3000/admin (log in with your ADMIN_PASSWORD)

No `npm install` is needed – there are no dependencies.

With Docker: `docker build -t sms . && docker run -p 3000:3000 -e ADMIN_PASSWORD=choose-a-password -v $(pwd)/data:/app/data sms`

## 2. Open the static site

Open `static-site/index.html` by double-clicking it. Or serve it:
`cd static-site && python3 -m http.server 8000` then visit http://localhost:8000

## 3. Use the WordPress version

1. Zip the `wordpress/sms-theme` folder (or upload the folder by FTP to `wp-content/themes/`).
2. WordPress Admin → Appearance → Themes → Add New → Upload Theme → activate **sms-theme**.
3. Tools → Import → WordPress (install the importer if asked) → choose `wordpress/sms-pages-import.xml` → Import.
4. Settings → Reading → set "A static page" and choose **Home** as the homepage.
5. Appearance → Menus: build your menu from the imported pages.

## Before going live
- Set strong `ADMIN_PASSWORD` and `SESSION_SECRET` (see `fullstack/.env.example`).
- Keep `fullstack/data/` on persistent storage when hosting.
- Confirm testimonials are real and have the Privacy/Terms pages legally reviewed.

More details: `fullstack/README.md` and `fullstack/ADMIN-GUIDE.md`.
