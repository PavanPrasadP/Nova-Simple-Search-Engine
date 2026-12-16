# NOVA Search

A lightweight, responsive browser-style homepage built with semantic HTML, CSS, and vanilla JavaScript. Searches open real Google results; website addresses open directly.

## Project files

- `index.html` — accessible page structure, built-in shortcuts, and the add-shortcut dialog.
- `style.css` — dark/light themes, responsive layouts, and motion/interaction styles.
- `script.js` — search routing, live clock and greeting, theme preference, keyboard shortcuts, and custom shortcut storage.
- `assets/icons/` — reserved for any future project icon assets. The current interface uses inline SVGs, so no external icon package is needed.

## Run in VS Code

1. Open the `nova-search` folder in Visual Studio Code.
2. Open `index.html` in a browser. Alternatively, use the Live Server extension and select **Open with Live Server**.
3. An internet connection is only needed for the optional Google Fonts and the websites you visit.

## Search behavior

Submitting the search form trims surrounding whitespace. Empty input does nothing. Ordinary text is encoded with `URLSearchParams` and sent to `https://www.google.com/search`; an HTTP(S) URL or a domain-like address opens directly. Non-web protocols are not opened.

## Test the features

1. Type a phrase and press **Enter**, then repeat with the arrow button. Confirm Google opens with the query in its search field.
2. Submit `https://github.com` and `github.com`; both should open the site directly.
3. Submit an empty or whitespace-only field; it should remain on NOVA.
4. Click **Add shortcut**, enter a name and a website/domain, and save. Refresh to confirm it persists; use the card's close control to remove it.
5. Add an invalid URL such as `javascript:alert(1)`; NOVA should show a validation message instead of opening it.
6. Toggle the theme and refresh; the chosen appearance should persist.
7. Check the clock/date and wait a second; the time updates every second and the greeting follows local time.
8. Press `/` outside an editable field to focus search. Press **Escape** with a query entered to clear and blur it.
9. Resize the browser to tablet and phone widths. Shortcut cards should reflow without horizontal page scrolling.

## Deploy with GitHub Actions

The `.github/workflows/deploy-pages.yml` workflow deploys the site to GitHub Pages whenever changes are pushed to `main`. It can also be started manually from the repository's **Actions** tab. The workflow publishes the project root directly; no build step or package installation is required.

After the first successful workflow run, the site will be available at:

`https://pavanprasadp.github.io/Nova-Simple-Search-Engine/`
