# Admin panel guide (full-stack version)

Open **your-website.com/admin** and log in with the admin password. The brown bar at the top has everything: **Pages, + New page, Messages, Menus, View site, Log out**.

## Edit a page
1. **Pages** > click **Edit** next to the page.
2. Change the text inside the big box. Page content is simple HTML:
   - `<h1>Title</h1>` is the page title, and `<p class="sub">…</p>` right under it is the short introduction. Keep both at the top.
   - `<h2>…</h2>` is a section heading, `<p>…</p>` is a paragraph, `<ul><li>…</li></ul>` is a bullet list.
   - A link: `<a href="/shop">Shop</a>` for pages on this site, or a full address for other sites.
   - A button: `<a class="btn" href="/shop">Shop now</a>`
3. Fill in **Short description**: this is the text Google shows under the page title.
4. Click **Save**, then **View** to check it. Every save keeps a backup copy.

## Add a new page
1. **+ New page**. Enter the **Title** and a **Web address** (letters, numbers and dashes, for example `case-study`).
2. Choose **Show in menu**: Main menu, Footer, or not at all.
3. Write the content, click **Save**. The page is live at your-website.com/case-study.

## Add cards (for example a new product)
Copy an existing card and change the words:
`<div class="grid"><div class="card"><h3>Title</h3><p>Description</p></div></div>`
Put several `<div class="card">…</div>` inside one `<div class="grid">…</div>`.

## Change prices on the Shop page
Prices are typed in the Shop page's content. Edit them there when the webshop changes. The text `<span class="price">€140</span>` holds a price.

## Messages
**Messages** shows what visitors sent through the contact form, newest first. Use **Delete** once you have answered.

## Menus
**Menus** shows the menu, footer and site settings. Each entry has `t` (text) and `h` (link). Keep the commas and quotes exactly as they are. If the format is broken, nothing is saved.

## Good habits
- Click **View** after every save.
- Do not delete the Home page.
- Keep the admin password private, and change it by changing the `ADMIN_PASSWORD` setting on the host.
- The folder called `data` holds all your content: back it up regularly.
