'use strict';
/* Spot Matching System - full-stack website (Node.js 18+, no dependencies)
   - Server-rendered pages with real URLs (/what, /shop, ...) for search engines
   - Admin panel at /admin: edit pages, add pages, edit menus, read contact messages
   - Contact form API (POST /api/contact), sitemap.xml, robots.txt                    */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = __dirname, DATA = path.join(ROOT, 'data'), PUB = path.join(ROOT, 'public');
const PORT = process.env.PORT || 3000;
const ADMIN_PW = process.env.ADMIN_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const WEBHOOK = process.env.CONTACT_WEBHOOK || '';       // optional: forward messages (Zapier, Make, Formspree...)
const RESERVED = ['admin', 'api', 'assets', 'style.css', 'app.js', 'robots.txt', 'sitemap.xml', 'llms.txt', 'favicon.ico'];

/* ---------- helpers ---------- */
const rd = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const wr = (f, o) => { const p = path.join(DATA, f); if (fs.existsSync(p)) fs.copyFileSync(p, p + '.bak'); fs.writeFileSync(p + '.tmp', JSON.stringify(o, null, 2)); fs.renameSync(p + '.tmp', p); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MIME = { '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY' };
const send = (res, code, body, type = 'text/html; charset=utf-8', extra = {}) => { res.writeHead(code, { 'Content-Type': type, ...SEC, ...extra }); res.end(body); };
const redirect = (res, to, extra = {}) => { res.writeHead(303, { Location: to, ...SEC, ...extra }); res.end(); };
const body = (req, max = 1e6) => new Promise((ok, no) => { let b = '', n = 0; req.on('data', c => { n += c.length; if (n > max) { no(new Error('too large')); req.destroy(); } else b += c; }); req.on('end', () => ok(b)); req.on('error', no); });
const form = async req => Object.fromEntries(new URLSearchParams(await body(req)));
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1))]; }));
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const makeSession = () => { const exp = String(Date.now() + 8 * 3600e3); return exp + '.' + sign(exp); };
const okSession = req => { const [exp, sig] = (cookies(req).sid || '').split('.'); if (!exp || !sig) return false; const good = sign(exp); return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good)) && Date.now() < +exp; };
const sameOrigin = req => { const o = req.headers.origin; return !o || new URL(o).host === req.headers.host; };
const ip = req => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const hits = new Map();
const limited = (key, max, ms) => { const now = Date.now(), a = (hits.get(key) || []).filter(t => now - t < ms); a.push(now); hits.set(key, a); return a.length > max; };
const baseUrl = req => (process.env.SITE_URL || ('http://' + req.headers.host)).replace(/\/$/, '');

/* ---------- public page layout ---------- */
function menuLi(m, cur) {
  const kids = m.c ? '<ul class="sub-menu">' + m.c.map(k => menuLi(k, cur)).join('') + '</ul>' : '';
  return `<li class="menu-item${m.cls ? ' ' + m.cls : ''}${m.h === cur ? ' current-menu-item' : ''}"><a href="${esc(m.h)}"${m.x ? ' target="_blank" rel="noopener"' : ''}>${esc(m.t)}</a>${kids}</li>`;
}
function ldjson(site, pg, base) {
  const U = 'https://www.spot-nordic.com/shop/product/p20xup_pub/';
  const o = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Spot-Nordic', url: 'https://www.spot-nordic.com', email: site.email, brand: 'Spot Matching System', address: { '@type': 'PostalAddress', streetAddress: 'Spoaholar 4', postalCode: '111', addressLocality: 'Reykjavik', addressCountry: 'IS' }, sameAs: ['https://www.linkedin.com/company/spot-matching-system/'] }];
  if (pg.id === 'home') o.push({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'SMS Upstream MAX (x) Publisher', applicationCategory: 'DesignApplication', operatingSystem: 'Windows 10, Windows 11', softwareRequirements: 'Adobe Photoshop', description: 'Image Composer and Checkpoint: produces media neutral SMS MAX images and audits or creates PDFs optimized for printing to ISO 12647-2 (PDF/X-1a, PDF/X-3, PDF/X-4).', url: U, publisher: { '@type': 'Organization', name: 'Spot-Nordic' }, offers: { '@type': 'Offer', price: '290', priceCurrency: 'EUR', url: U } });
  const q = [...String(pg.html).matchAll(/<summary>(.*?)<\/summary>\s*(?:<div[^>]*>)?(.*?)<\/details>/gs)].map(m => ({ '@type': 'Question', name: m[1].replace(/<[^>]+>/g, '').trim(), acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })).filter(x => x.name && x.acceptedAnswer.text);
  if (pg.id === 'faq' && q.length) o.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: q });
  return o.map(x => '<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, '\\u003c') + '</script>').join('');
}
function layout(site, pg, cur, base) {
  const home = pg.id === 'home';
  const title = home ? 'Spot Matching System – SMS colours' : `${pg.title} – Spot Matching System`;
  const desc = pg.desc || 'Spot Matching System (SMS): the cross-media colour system for print, web, mobile and TV.';
  const url = base + (home ? '/' : '/' + pg.id);
  const credit = site.creditUrl ? `<a href="${esc(site.creditUrl)}" target="_blank" rel="noopener">${esc(site.creditName)}</a>` : esc(site.creditName);
  const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Spot-Nordic', url: base, sameAs: ['https://www.linkedin.com/company/spot-matching-system/'] };
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E🎨%3C/text%3E%3C/svg%3E">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(base)}/assets/hero.jpg">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("th2")||"light"}catch(e){document.documentElement.dataset.theme="light"}</script>
<link rel="stylesheet" href="/style.css">${ldjson(site, pg, base)}</head><body>
<div id="bar"></div>
<header><a href="/"><img id="logo" src="/assets/logo.png" alt="Spot Matching System"></a>
<nav id="nav"><ul class="menu">${site.menu.map(m => menuLi(m, cur)).join('')}</ul></nav>
<button id="theme" aria-label="Toggle light/dark theme">&#9728;</button><button id="menu-toggle" aria-label="Menu">&#9776;</button></header>
<main id="app" class="site-main"><div class="fade" data-p="${esc(pg.id)}" data-t="${esc(pg.title)}">${pg.html}</div></main>
<section class="why-img"><img src="/assets/why-choose-sms.png" alt="Why choose SMS? 3C cross-media colour consistency, no proprietary inks or subscriptions, accurate on all calibrated screens, built for global ISO printing standards, future-proof for modern branding" width="425" height="328" loading="lazy"></section>
<section class="cta"><h2>Ready to Standardize Your Colour Workflow?</h2><p>Join the global network of SMS READY professionals. Equip your team with the tools to achieve total colour predictability.</p><a class="btn" href="${esc(site.shop)}" target="_blank" rel="noopener">Browse Store</a><a class="btn o" href="/contact">Contact Sales</a></section>
<footer id="foot"><div class="fg"><div><b class="fl">SPOT-NORDIC</b><p>Developer of the Spot Matching System&reg;. Predictable colour across print, web, mobile and real screens.</p></div>
${site.footer.map(c => `<div><h4>${esc(c.t)}</h4><ul class="menu">${c.l.map(l => `<li><a href="${esc(l.h)}"${l.x ? ' target="_blank" rel="noopener"' : ''}>${esc(l.t)}</a></li>`).join('')}</ul></div>`).join('')}</div>
<p class="cp">&copy; ${new Date().getFullYear()} Spot-Nordic &middot; <a href="https://www.spot-nordic.com" target="_blank" rel="noopener">www.spot-nordic.com</a> &middot; All rights reserved. &middot; <a href="/website">Website by ${credit}</a></p></footer>
<button id="totop" aria-label="Back to top">&uarr;</button><script src="/app.js"></script></body></html>`;
}

/* ---------- admin ---------- */
const A_CSS = `body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#eff1f4;color:#3a2c2a}header{background:#83534d;color:#fff;padding:14px 24px;display:flex;gap:20px;align-items:center;flex-wrap:wrap}header a{color:#fff;text-decoration:none;font-weight:600}header b{margin-right:auto}main{max-width:980px;margin:24px auto;padding:0 20px}table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden}td,th{padding:10px 14px;border-bottom:1px solid #e3e5ea;text-align:left;vertical-align:top}th{background:#f6f0ef}input,select,textarea{font:inherit;width:100%;padding:10px;border:1px solid #cfd3da;border-radius:8px;box-sizing:border-box;background:#fff}textarea{font-family:ui-monospace,Menlo,monospace;font-size:13px}label{display:block;margin:14px 0 4px;font-weight:600}button,.btn{background:#da5d55;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}.btn.alt,button.alt{background:#83534d}button.del{background:#999}.note{background:#fff;border-left:4px solid #da5d55;padding:12px 16px;border-radius:8px;margin:14px 0}.row{display:grid;grid-template-columns:1fr 1fr;gap:16px}`;
const aPage = (t, inner) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t)} – SMS admin</title><style>${A_CSS}</style></head><body><header><b>SMS website admin</b><a href="/admin">Pages</a><a href="/admin/edit">+ New page</a><a href="/admin/messages">Messages</a><a href="/admin/menu">Menus</a><a href="/" target="_blank">View site</a><a href="/admin/logout">Log out</a></header><main>${inner}</main></body></html>`;
const aLogin = (msg = '') => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Admin login</title><style>${A_CSS}form{max-width:360px;margin:12vh auto;background:#fff;padding:30px;border-radius:16px}</style></head><body><form method="post" action="/admin/login"><h2>Admin login</h2>${msg ? `<p class="note">${esc(msg)}</p>` : ''}<label>Password</label><input type="password" name="pw" autofocus required><p><button>Log in</button></p></form></body></html>`;
const prune = (menu, h) => menu.filter(m => m.h !== h).map(m => m.c ? { ...m, c: prune(m.c, h) } : m);

async function admin(req, res, u) {
  const p = u.pathname;
  if (!ADMIN_PW) return send(res, 503, aLogin('Admin is disabled: set the ADMIN_PASSWORD environment variable and restart the server.'));
  if (p === '/admin/login' && req.method === 'POST') {
    if (!sameOrigin(req)) return send(res, 403, 'Forbidden');
    if (limited('login:' + ip(req), 5, 15 * 60e3)) return send(res, 429, aLogin('Too many attempts. Try again in 15 minutes.'));
    const f = await form(req), a = Buffer.from(sign(String(f.pw || ''))), b = Buffer.from(sign(ADMIN_PW));
    if (crypto.timingSafeEqual(a, b)) return redirect(res, '/admin', { 'Set-Cookie': `sid=${makeSession()}; HttpOnly; SameSite=Strict; Path=/admin; Max-Age=28800${process.env.NODE_ENV === 'production' ? '; Secure' : ''}` });
    return send(res, 401, aLogin('Wrong password.'));
  }
  if (!okSession(req)) return send(res, 200, aLogin());
  if (p === '/admin/logout') return redirect(res, '/admin', { 'Set-Cookie': 'sid=; Path=/admin; Max-Age=0' });
  if (req.method === 'POST' && !sameOrigin(req)) return send(res, 403, 'Forbidden');
  const pages = rd('pages.json'), site = rd('site.json');

  if (p === '/admin') return send(res, 200, aPage('Pages', `<h1>Pages</h1><table><tr><th>Title</th><th>Address</th><th></th></tr>${pages.map(g => `<tr><td>${esc(g.title)}</td><td><a href="${g.id === 'home' ? '/' : '/' + esc(g.id)}" target="_blank">${g.id === 'home' ? '/' : '/' + esc(g.id)}</a></td><td><a class="btn alt" href="/admin/edit?id=${esc(g.id)}">Edit</a></td></tr>`).join('')}</table>`));
  if (p === '/admin/edit' && req.method === 'GET') {
    const g = pages.find(x => x.id === u.searchParams.get('id')) || { id: '', title: '', desc: '', html: '<h1>New page</h1>\n<p class="sub">A short introduction.</p>\n<p>Write your content here.</p>' };
    const isNew = !g.id;
    return send(res, 200, aPage(isNew ? 'New page' : 'Edit ' + g.title, `<h1>${isNew ? 'New page' : 'Edit page'}</h1><div class="note">Content is HTML. Keep the first <code>&lt;h1&gt;</code> and the <code>&lt;p class="sub"&gt;</code> line below it: they become the page header. Use <code>&lt;div class="grid"&gt;&lt;div class="card"&gt;…&lt;/div&gt;&lt;/div&gt;</code> for cards.</div>
<form method="post" action="/admin/save"><input type="hidden" name="orig" value="${esc(g.id)}"><div class="row"><div><label>Title</label><input name="title" value="${esc(g.title)}" required></div><div><label>Web address (letters, numbers, dashes)</label><input name="id" value="${esc(g.id)}" pattern="[a-z0-9-]{1,40}" ${isNew ? '' : 'readonly'} required></div></div>
<label>Short description (shown in Google results)</label><input name="desc" value="${esc(g.desc)}" maxlength="200">${isNew ? `<label>Show in menu</label><select name="nav"><option value="">Not in a menu</option><option value="main">Main menu</option><option value="footer">Footer (Company column)</option></select>` : ''}
<label>Content (HTML)</label><textarea name="html" rows="26">${esc(g.html)}</textarea><p><button>Save</button> ${isNew ? '' : `<a class="btn alt" href="/${g.id === 'home' ? '' : esc(g.id)}" target="_blank">View</a>`}</p></form>
${isNew || g.id === 'home' ? '' : `<form method="post" action="/admin/delete" onsubmit="return confirm('Delete this page?')"><input type="hidden" name="id" value="${esc(g.id)}"><button class="del">Delete page</button></form>`}`));
  }
  if (p === '/admin/save' && req.method === 'POST') {
    const f = await form(req), id = String(f.id || '').trim();
    if (!/^[a-z0-9-]{1,40}$/.test(id) || RESERVED.includes(id)) return send(res, 400, aPage('Error', '<p class="note">Invalid or reserved web address.</p>'));
    const i = pages.findIndex(x => x.id === (f.orig || id)), rec = { id, title: String(f.title || '').slice(0, 120), nav: '', desc: String(f.desc || '').slice(0, 200), html: String(f.html || '') };
    if (i >= 0) { rec.nav = pages[i].nav || ''; pages[i] = rec; }
    else {
      if (pages.some(x => x.id === id)) return send(res, 400, aPage('Error', '<p class="note">That address already exists.</p>'));
      pages.push(rec);
      if (f.nav === 'main') { const k = site.menu.findIndex(m => m.cls === 'nav-shop'); site.menu.splice(k < 0 ? site.menu.length : k, 0, { t: rec.title, h: '/' + id }); wr('site.json', site); }
      if (f.nav === 'footer') { (site.footer[site.footer.length - 1].l).push({ t: rec.title, h: '/' + id }); wr('site.json', site); }
    }
    wr('pages.json', pages);
    return redirect(res, '/admin');
  }
  if (p === '/admin/delete' && req.method === 'POST') {
    const f = await form(req); if (f.id === 'home') return redirect(res, '/admin');
    wr('pages.json', pages.filter(x => x.id !== f.id));
    site.menu = prune(site.menu, '/' + f.id); site.footer.forEach(c => c.l = c.l.filter(l => l.h !== '/' + f.id)); wr('site.json', site);
    return redirect(res, '/admin');
  }
  if (p === '/admin/messages') {
    let m = []; try { m = rd('messages.json'); } catch (e) { }
    if (req.method === 'POST') { const f = await form(req); wr('messages.json', m.filter(x => x.id !== f.id)); return redirect(res, '/admin/messages'); }
    return send(res, 200, aPage('Messages', `<h1>Contact messages (${m.length})</h1>${m.length ? `<table><tr><th>When</th><th>From</th><th>Message</th><th></th></tr>${m.slice().reverse().map(x => `<tr><td>${esc(x.at.slice(0, 16).replace('T', ' '))}</td><td>${esc(x.n)}<br><a href="mailto:${esc(x.e)}">${esc(x.e)}</a></td><td><b>${esc(x.s)}</b><br>${esc(x.m).replace(/\n/g, '<br>')}</td><td><form method="post"><input type="hidden" name="id" value="${esc(x.id)}"><button class="del">Delete</button></form></td></tr>`).join('')}</table>` : '<p class="note">No messages yet.</p>'}`));
  }
  if (p === '/admin/menu') {
    if (req.method === 'POST') {
      const f = await form(req);
      try { const s2 = JSON.parse(f.json); if (!Array.isArray(s2.menu) || !Array.isArray(s2.footer)) throw 0; wr('site.json', s2); return redirect(res, '/admin/menu'); }
      catch (e) { return send(res, 400, aPage('Menus', '<p class="note">That is not valid. Nothing was saved. Go back and check the commas and quotes.</p>')); }
    }
    return send(res, 200, aPage('Menus', `<h1>Menus and site settings</h1><div class="note">Edit the menu entries (t = text, h = link, c = dropdown items, x = opens in new tab), the footer columns, the shop address, email and builder credit. If you break the format, nothing is saved.</div><form method="post"><textarea name="json" rows="34">${esc(JSON.stringify(site, null, 2))}</textarea><p><button>Save</button></p></form>`));
  }
  return send(res, 404, aPage('Not found', '<p class="note">Not found.</p>'));
}

/* ---------- contact API ---------- */
const MAIL_TO = process.env.MAIL_TO || 'support@spotmatchingsystem.com', RESEND = process.env.RESEND_API_KEY, MAIL_FROM = process.env.MAIL_FROM || 'SMS Website <onboarding@resend.dev>';
function mail(r) { if (!RESEND) return; fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + RESEND, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: MAIL_FROM, to: [MAIL_TO], reply_to: r.e, subject: '[SMS website] ' + r.s, text: 'From: ' + r.n + ' <' + r.e + '>\n\n' + r.m }) }).then(x => { if (!x.ok) x.text().then(t => console.error('mail failed', x.status, t)); }).catch(err => console.error('mail failed:', err.message)); }
async function contact(req, res) {
  const j = (c, o) => send(res, c, JSON.stringify(o), 'application/json');
  if (!sameOrigin(req)) return j(403, { error: 'Forbidden' });
  if (limited('contact:' + ip(req), 5, 3600e3)) return j(429, { error: 'Too many messages. Please try again later.' });
  let d; try { d = JSON.parse(await body(req, 20000)); } catch (e) { return j(400, { error: 'Invalid request.' }); }
  if (d.hp) return j(200, { ok: true });                                         // honeypot: bots fill this in
  const n = String(d.n || '').trim().slice(0, 100), e = String(d.e || '').trim().slice(0, 150), s = String(d.s || '').trim().slice(0, 150), m = String(d.m || '').trim().slice(0, 5000);
  if (!n || !m || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return j(400, { error: 'Please enter your name, a valid email address and a message.' });
  let all = []; try { all = rd('messages.json'); } catch (x) { }
  const rec = { id: crypto.randomBytes(6).toString('hex'), at: new Date().toISOString(), n, e, s: s || '(no subject)', m };
  all.push(rec); wr('messages.json', all.slice(-1000));
  if (WEBHOOK) fetch(WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec) }).catch(err => console.error('webhook failed:', err.message));
  mail(rec);
  return j(200, { ok: true });
}

/* ---------- server ---------- */
http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    if (p.length > 1 && p.endsWith('/')) return redirect(res, p.slice(0, -1));
    if (p.startsWith('/admin')) return await admin(req, res, u);
    if (p === '/api/contact' && req.method === 'POST') return await contact(req, res);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', 'text/plain');
    if (p === '/favicon.ico') return send(res, 204, '');
    if (p === '/robots.txt') return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: Googlebot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: Bingbot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: OAI-SearchBot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: GPTBot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: ChatGPT-User\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: ClaudeBot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: Claude-SearchBot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: PerplexityBot\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nUser-agent: Google-Extended\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`, 'text/plain');
    const pages = rd('pages.json'), site = rd('site.json');
    if (p === '/llms.txt') { const b = baseUrl(req); return send(res, 200, `# Spot-Nordic: Spot Matching System (SMS)\n\n> The Spot Matching System (SMS) is a colour system developed by Spot-Nordic in Iceland. Every SMS colour is defined by a fixed CIELAB value, so brand colours stay consistent across print (ISO 12647), web, mobile and TV. There are six systems with 2,607 colours each and no special inks.\n\n## SMS Upstream MAX (x) Publisher\nWindows 10-11 app (requires Adobe Photoshop) with Image Composer and Checkpoint. It produces media neutral SMS MAX images and audits or creates PDFs for ISO 12647-2 printing (PDF/X-1a, PDF/X-3, PDF/X-4). Shop: https://www.spot-nordic.com/shop/product/p20xup_pub/\n\n## Pages\n${pages.map(g => '- [' + g.title + '](' + b + (g.id === 'home' ? '/' : '/' + g.id) + '): ' + (g.desc || '')).join('\n')}\n\n## Contact\nsupport@spotmatchingsystem.com, Spot-Nordic, Spoaholar 4, 111 Reykjavik, Iceland. Shop: https://www.spot-nordic.com/shop/\n`, 'text/plain; charset=utf-8'); }
    if (p === '/sitemap.xml') return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(g => `<url><loc>${baseUrl(req)}${g.id === 'home' ? '/' : '/' + g.id}</loc></url>`).join('')}</urlset>`, 'application/xml');
    if (p === '/style.css' || p === '/app.js' || p.startsWith('/assets/')) {
      const f = path.normalize(path.join(PUB, p));
      if (!f.startsWith(PUB) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return send(res, 404, 'Not found', 'text/plain');
      return send(res, 200, fs.readFileSync(f), MIME[path.extname(f)] || 'application/octet-stream', { 'Cache-Control': 'public, max-age=3600' });
    }
    const id = p === '/' ? 'home' : p.slice(1), pg = pages.find(g => g.id === id);
    if (!pg) return send(res, 404, layout(site, { id: '404', title: 'Page not found', desc: '', html: '<h1>Page not found</h1><p class="sub">Sorry, we could not find that page.</p><p><a class="btn" href="/">Back to the home page</a></p>' }, '', baseUrl(req)), 'text/html; charset=utf-8', { 'Cache-Control': 'no-cache' });
    return send(res, 200, layout(site, pg, p, baseUrl(req)), 'text/html; charset=utf-8', { 'Cache-Control': 'no-cache' });
  } catch (e) { console.error(e); send(res, 500, 'Server error', 'text/plain'); }
}).listen(PORT, () => console.log(`SMS website running on http://localhost:${PORT}  (admin: /admin ${ADMIN_PW ? '' : '- DISABLED, set ADMIN_PASSWORD'})`));
