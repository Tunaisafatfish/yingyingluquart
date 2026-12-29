# Artist Portfolio

A static, dependency-free artist website in a minimal gallery style
(white page, name in capitals, a single top bar: Home · Paintings · Drawings · Sculpture · Info · Instagram).

## Pages
- `index.html` — Home: one large featured work with a caption
- `paintings.html`, `drawings.html`, `sculpture.html` — works grouped by year; click a work for a full-screen view (← → keys, Esc)
- `info.html` — bio, contact and CV

## Add your work
1. Put images in `works/paintings/`, `works/drawings/`, `works/sculpture/`.
2. Edit `works.js`: one line per work (`src`, `title`, `year`, `medium`, `size`), plus `HOME_FEATURE` for the Home page.

## Personalize
- Replace `ARTIST NAME` in all five `.html` files.
- Set your Instagram URL (search for `https://www.instagram.com/`).
- Fill in `info.html`.

## Put it online with GitHub Pages
1. On github.com, create a new **public** repository (e.g. `yingyinglu-qu`).
2. Click **uploading an existing file**, then drag in **everything inside this folder**
   (not the folder itself): the `.html` files, `styles.css`, `script.js`, `works.js`,
   and the `works` folder. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose
   **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at `https://<your-username>.github.io/<repo-name>/`.

To update later: upload the changed files again in the repository (same names overwrite).

Full-size originals are kept outside this folder in `../originals/` and are not part of the site.

## Preview
```sh
python3 -m http.server 4173
```
Then visit http://localhost:4173.
