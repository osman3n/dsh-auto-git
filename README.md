[![Auto Git for DeepSeek Harness](assets/banner.png)](https://github.com/osman3n/dsh-auto-git)

**Value-first Git automation for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness).** Auto Git watches completed chats for genuinely valuable changes, makes a focused local commit, and pushes only to the branches, repositories, and accounts you choose. It runs beside your conversation — never inside it.

## Highlights

- **Easy on/off.** Switch a project on or off from the **Auto Git** control in the chat header. The master switch pauses every project at once.
- **Value-first commits.** Tiny edits, failed or aborted turns, no-op changes, and sensitive files are skipped. A qualified turn is judged by a separate model before anything is committed.
- **Quiet by design.** No messages, tools, or instructions are injected into the main conversation. Your chat model and its context stay untouched.
- **Choose the destination.** Connect GitHub, GitLab, Gitea, or any HTTPS Git remote. Add several accounts and push one project to multiple repositories.
- **Pick the accounts per project.** Tick the Git accounts your project pushes to in **Settings → Git accounts**. Ticking an account opens a picker for its repository: reuse an existing one, create a new private or public repository on the next push, or paste HTTPS URLs for a generic host. The repository you pick becomes an auto-push destination. Only ticked accounts receive pushes — automatic or manual — and unticking an account keeps its repositories but skips them.
- **Per-target auto-push.** Each chosen destination gets automatic pushes. Use the toggle on a repository to keep it for manual **Push now** updates only; **Push now** lists just the repositories on the project's ticked accounts.
- **Branches and models on your terms.** Track one local branch per project, switch branches or create a new local branch from settings, and choose the judgment model and its reasoning effort. A **Fetch** button on each card reloads the branch list from disk or re-fetches the available models from your DSH providers on demand.
- **Guided setup.** Turn a non-Git folder into a repository with a suggested name, visibility, branch, account, and model — all in one dialog. Detected GitHub CLI accounts are ready to pick; more accounts can be added inline.
- **Audit trail.** See why turns were skipped, what was committed, and where pushes succeeded or failed in the Activity tab.

## Quick control, right in the chat header

<p align="center"><img src="assets/quick-control.png" width="360" alt="Auto Git quick control showing project switch, auto-commit, auto-push and settings"></p>

Open **Auto Git** from any chat header to see the current project at a glance. Toggle the project, auto-commit, or auto-push, then open **Settings** for branch and destination controls without leaving the conversation.

## How it decides

1. **A turn finishes.** Auto Git only looks at completed top-level chat turns; subagent and parent turns are ignored.
2. **Cheap rules run first.** The turn must contain eligible text changes and pass branch, worktree, sensitive-file, size, and binary checks.
3. **A hidden judge answers one question:** _is this change worth a commit?_ It receives fixed rules, changed paths and line counts, and the sanitized diff — up to 100 files and 400 KiB. It never sees the chat transcript, tool logs, or credentials.
4. **A focused commit is created.** Only the files changed by that qualified turn are committed, using an isolated temporary Git index. Pre-existing dirty or unrelated staged changes are left alone.
5. **Only the repositories on your ticked accounts receive the push.** Auto-push targets get it immediately; manual targets wait for **Push now**.

## Install

Requires DeepSeek Harness **0.2.3 or newer** and `git` on your PATH.

```powershell
dsh plugin add github:osman3n/dsh-auto-git
```

Then open **Plugins → Auto Git** in DSH and refresh the page if needed. You can also add the repository as a plugin bundle through DSH's Plugin Manager.

> Auto Git is installed as a bundle and does not add itself to any chat until you use its controls. The quick control appears in the conversation header after the client refreshes.

## Quick start

1. **Open a chat folder.** If it is already a Git repository, Auto Git finds it. If not, click **Set up Git repository** in the Auto Git control.
2. **Set up a repository.** Confirm the suggested name, choose **Private** or **Public**, pick or type a branch, choose the Git account, and select the judgment model and effort. Auto Git initializes Git, commits the folder's eligible files, creates an empty remote repository, pushes the chosen branch, and tracks it.
3. **Choose accounts and targets.** Open **Plugins → Auto Git → Push targets** (or **Settings → Git accounts**). Add local or hosted accounts, then tick the accounts this project pushes to: each tick opens a picker for that account's repository (an existing repo, a new private or public one created on first push, or HTTPS URLs for a generic host). Picked repositories become auto-push destinations; the per-target toggle can switch one back to manual **Push now** only.
4. **Pick the judge.** In **Model**, choose any available DSH provider/model and optionally its reasoning effort. Leave **Model default** to follow the model's own default.
5. **Turn it on.** Enable **Auto-commit valuable changes** in Overview. Enable **Auto-push after valuable commits** when you want qualified commits delivered without an extra click.
6. **Keep working.** When a valuable turn completes, Auto Git records its decision, commits, and optionally pushes. Everything is reported in the panel and header control.

## Supported remotes

| Provider | Authentication | Notes |
| --- | --- | --- |
| **GitHub** | Classic token with `repo`, or fine-grained token with repository contents write | Empty repository creation needs repository creation permission. GitHub CLI accounts already signed in locally are detected automatically. |
| **GitLab** | Personal access token with `api` scope | Self-hosted instances are supported. Auto-create can initialize private or public projects. |
| **Gitea** | Token with repository read/write permission | Use the instance's HTTPS URL. Auto-create needs repository creation rights. |
| **Generic Git** | HTTPS URL, username, and token/password | Existing repositories only. Plain HTTP is accepted only for localhost. |

Tokens are stored through DeepSeek Harness's credentials service — never in Auto Git's state file and never shown again.

## Safety rules

- Auto Git initializes a repository only when you confirm **Set up Git repository** in the onboarding dialog.
- Before committing, it checks the tracked branch, HEAD, in-progress Git operations, and the files changed in this turn.
- Sensitive paths such as `.env*`, `.npmrc`, `.netrc`, `.git-credentials`, private keys, and certificates block an automatic commit. Example and template files are allowed.
- Binary, oversized, submodule, and otherwise unsafe changes are skipped rather than partially committed.
- Auto-commit refuses to run without an available configured model and a Git author identity in the repository.
- Existing repositories are never renamed and their default branch is never changed. For auto-created repositories, the first push uses your tracked branch and sets it as the default branch.

## Configuration reference

| Control | What it does |
| --- | --- |
| **Master switch** | Pauses or resumes automation for every project. |
| **This project** (header control) | Enables or pauses the current project. Turning a project on resumes the master switch if it was paused. |
| **Auto-commit valuable changes** | Allows the hidden judge to approve and commit qualified turns. |
| **Auto-push after valuable commits** | Pushes each new valuable commit to targets with auto-push enabled. |
| **Tracked branch** | The one local branch Auto Git monitors and pushes. Switch it, or create a new branch from the current commit, while the worktree is clean. |
| **Model / Reasoning effort** | The DSH model used only for commit-value judgment, plus its optional effort override. |
| **Push targets → Auto-push** | Per-destination automatic delivery. Disable it to use **Push now** manually. Only repositories on ticked accounts are pushed. |

## Privacy and data

- The judgment request contains only fixed commit policy rules, changed file paths and stats, and diff text clipped to policy limits. Chat messages and tool output are not sent.
- Auto Git's state lives under the DSH profile (`auto-git-data/state.json`); secrets live in DSH Credentials.
- History keeps up to 500 records. Nothing is uploaded anywhere except the Git pushes you configure.

## Development

```powershell
git clone https://github.com/osman3n/dsh-auto-git
cd dsh-auto-git
npm install
npm run typecheck
npm test
npm run build
```

The build produces the host bundle `index.js` and the browser bundle `client.js`. For local development, link this folder as a DSH plugin bundle through Plugin Manager, then refresh the DSH page after rebuilding when the plugin is already running.

### Verification

- `npm test` covers Git guards and isolated commits, sensitive-file blocking, hidden judge parsing and retries (including reasoning effort), providers, multi-target pushes, per-project account selection and destination picking, switch behavior, aborted/subagent turns, repository onboarding (including a non-default branch), clean-worktree branch switching, local account detection, and reasoning-effort selection.
- `npm run typecheck` and `npm run build` validate the TypeScript sources and browser/host bundles.

### Project layout

- `src/service.ts` — project state machine, turn capture, guarded commits, push targets, create-on-first-push.
- `src/git.ts` — Git execution with an isolated index and askpass-based push credentials.
- `src/judge.ts` — hidden value judgment, strict decision parsing, no main-chat coupling.
- `src/providers.ts` — GitHub, GitLab, Gitea adapters and repository creation.
- `src/policy.ts` — sensitive-path, diff, and URL policy.
- `src/store.ts` — validated JSON state in the DSH profile.
- `src/client/` — React controls and bilingual interface copy.
- `docs/superpowers/specs/` — design specification.
- `assets/` — icon, README banner, and interface screenshot.

## License

[MIT](LICENSE)
