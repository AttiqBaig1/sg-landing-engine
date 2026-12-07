# SG Landing Engine

Landing pages for Singapore home-service businesses (16 niches). Open the dashboard, enter business name, niche, phone and address, and get a ready landing page link.

- Dashboard: `index.html` (no password)
- Clean link: `/<business-slug>` (saved from the dashboard). Long form: `site.html?n=NAME&s=NICHE&p=PHONE&a=ADDRESS` (optional: `t` town, `w` WhatsApp, `y` years, `r` rating, `rc` review count, `l` licence, `h` hours, `e` email, `hl` headline)
- Niches and content: `assets/niches.js`

## WordPress
Dashboard → **WordPress** tab: site URL, username and an Application Password (WP Admin → Users → Profile → Application Passwords). After connecting, every generated page is also published on your site as `yoursite.com/<business-slug>/` (one Custom HTML block, CSS scoped under `#sgl-root`). Same slug again updates the page.

After changing `assets/site.css`, run `node build-wp-css.js` to refresh `assets/wp.css` (used by WordPress pages).
