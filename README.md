# AI FIELD GUIDE

An offline planner for deciding which AI models and computers to try. Choose a job, check memory estimates and compare three setups before buying hardware.

**[Download the offline guide](https://github.com/Jbenton1/AI-Field-Guide/raw/refs/heads/main/dist/AI-Field-Guide-v5.2.html)** | [Report an issue](https://github.com/Jbenton1/AI-Field-Guide/issues/new/choose)

**[Open the HTML file on GitHub](dist/AI-Field-Guide-v5.2.html)** · [Methods](METHODS.md) · [Evidence policy](EVIDENCE.md) · [Changes](CHANGELOG.md)

## Start in ten seconds

Open the file above, choose **Download raw file**, then double-click the saved HTML. No account, server, install or API key is needed. The guide does not run or download models. External references open online only when you follow a link.

![Blank planner showing three starting steps](docs/preview.png)

1. **Plan** starts empty. Check a task or choose a preset.
2. **Models** filters the catalog by topics and hardware. Match all requires every checked topic. Check compatibility and terms on the exact file card.
3. **Hardware** separates cards, pairs and complete machines. Compare within a price category.
4. **Compare** shows three independent plans. Duplicate an option to change one variable at a time.
5. **Speed** and **PDFs** translate rates into estimated times. **Sources** explains where results disagree.

## How much trust should I place in the results?

A memory fit is a planning estimate. It cannot guarantee software compatibility, sustained speed or quality. Prices are dated snapshots. Use a representative test before buying. The guide distinguishes measured reports from estimates and keeps conflicting results visible.

## Sharing and privacy

The app works locally. A shared link or JSON export contains your settings, three options and pinned plan. Review before posting. Local files copy only the plan fragment. Share the HTML separately and use Import plan. See [privacy](PRIVACY.md).

## Contribute

Use Issues for a public benchmark, model or hardware correction. Use [private reporting](SECURITY.md) for security concerns. Read [contribution instructions](CONTRIBUTING.md) and [community guidelines](CODE_OF_CONDUCT.md). The roadmap in [Methods](METHODS.md) includes regional quotes, power measurements and multi-GPU checks.

## Build from source

Use Node.js 22 or newer in the repository root. No dependencies are needed for the core checks.

```sh
node scripts/validate-data.js
node scripts/build.js
node scripts/test.js
node scripts/privacy-check.js
```

The data and schemas define the catalog. Edit src for the interface and calculations. Commit the rebuilt dist file with source changes. The optional browser tests use Playwright and Chromium. See [release checks](RELEASING.md).

## Project information

[Maintainer on LinkedIn](https://www.linkedin.com/in/jeremymbenton/) · [Attribution and licensing](NOTICE.md)

No model weights, third-party software installers or user files are included.