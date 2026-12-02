# Commercial Banking Final Review

A study site for the Commercial Banking final. It covers the new material (Credit Risk I and II, Operational Risk, Futures and Forwards, Swaps) and the main topics from Exams 1 and 2.

It is plain HTML, CSS, and JavaScript. There is no build step, no framework, and no server.

## Files

```
index.html   page structure and navigation
styles.css   all styling, including light and dark mode
script.js    study content, routing, quizzes, practice tracking
README.md    this file
```

## Publish with GitHub Pages

1. Upload `index.html`, `styles.css`, `script.js`, and `README.md` to the root of a GitHub repository (or push them with git).
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose the branch that holds the files (for example `main`) and the **/ (root)** folder, then click **Save**.
5. After a minute or two the site will be live at `https://<your-username>.github.io/<repository-name>/`.

To update the site later, replace the files in the repository. GitHub Pages republishes automatically.

## Open it locally

Double-click `index.html`. Everything works from the file system, including progress tracking.

## Notes

- Navigation uses the URL hash (for example `#/quiz` or `#/review/swaps`), so refreshing a tab and the browser's back and forward buttons work on GitHub Pages without any configuration.
- Progress (completed problems, quiz answers, calculation score) and the light/dark setting are saved in the browser's localStorage. Clearing site data resets them. Progress does not sync between devices or browsers.
- The Inter font loads from Google Fonts. Without an internet connection the site falls back to the system font and still works.
