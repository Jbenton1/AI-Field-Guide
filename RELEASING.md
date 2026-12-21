# Release checklist

1. Start in a clean directory with only the reviewed archive contents. Use a separate repository. Check the destination, Git author name and [private email settings](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/blocking-command-line-pushes-that-expose-your-personal-email-address). Avoid importing old history.
2. Decide on licensing for original code and documentation. Review provenance and redistribution rights for historical data. Update NOTICE.md and add the approved LICENSE.
3. Set publicRepo in src/app.js to the confirmed public repository URL. GitHub Pages project paths are detected automatically. Set the README launch link only once Pages is live. Use the built HTML as index.html in the Pages deployment, or link to the file under dist.
4. Run the README checks. For optional UI tests install Playwright and Chromium in a separate development environment. Set CHROME_PATH if using installed Chrome. Run node scripts/browser-test.js, node scripts/ui.cjs and node scripts/release-test.js from the root. Test with the network disabled, verify restored plans and check mobile widths. Refresh the blank preview when needed.
5. Inspect git status, staged changes and commit metadata. Verify source links and review the exact exported archive. Do not commit credentials, hidden development folders, private datasets, test traces or unreviewed images.
6. Enable private vulnerability reporting, secret scanning and push protection where available. Require validation on the main branch. Restrict workflow permissions and review changes to CI before merging. Avoid granting untrusted builds access to secrets.
7. Mark the first beta as a prerelease. Attach the HTML and checksums, record limitations and link the changelog. Test the download from a signed-out browser. Confirm the repository, release and issue links reach their intended targets.

The public beta tag and internal guide edition are separate. This checklist does not change any account or repository settings.
