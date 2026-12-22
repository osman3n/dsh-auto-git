# DSH Auto Git

An independent Git assistant for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness). It watches completed top-level chats, asks a hidden pre-configured model whether the turn produced a valuable change, creates a focused local commit when the answer is yes, and pushes the tracked branch only to the repositories and accounts you choose.

Auto Git does **not** inject messages, tools, or extra instructions into the main conversation and does not change the chat model or its context.

## What is included

- **Easy on/off:** a master switch, a per-project switch, and a quick control in every conversation header. Open the **Auto Git** popover and click its **Settings** button for a compact in-place editor of the branch, Git accounts and repositories — no trip to the Plugins page and nothing added to the conversation.
- **Guided repository setup:** for a chat folder that is not a Git repository yet, choose a repository name, visibility, branch, Git account, and judgment model in one dialog. Local GitHub CLI accounts are detected automatically; more GitHub, GitLab, Gitea or generic accounts can be added.
- **Value-first commits:** ordinary, tiny, failed, or aborted turns are not committed. A qualified, completed turn must contain non-sensitive text changes; the diff is sent to the independent judgment model.
- **Single tracked branch:** each project tracks one local branch at a time. Pick another local branch from **Auto Git → Settings** or Overview to switch to it (the working tree must be clean); if you change branches outside Auto Git, it pauses automation until you rebind or switch back.
- **Multiple accounts and targets:** connect GitHub, GitLab, Gitea, or any existing HTTPS Git repository. One project can push to several accounts/repositories; choose auto-push per target.
- **Manual big-update pushes:** untick a target's auto-push and press **Push now** whenever you want to send the latest valuable commit there, even while automatic commits are off.
- **Optional auto-create on first push:** for GitHub, GitLab and Gitea, you can name a new public or private repository for a target. It is created empty on the first push from the tracked branch, that branch is pushed as the initial commit, and the platform default branch is set and verified to the same name. Any valid branch name works.
- **Audit trail:** skipped turns, commits, failed pushes and manual pushes are listed in the Activity tab and stored locally.

## Safety rules

- Auto Git never runs `git init` and never commits pre-existing dirty or unrelated staged changes.
- It checks the tracked branch, HEAD, ongoing Git operations, and changed files before committing.
- Sensitive paths (`.env*`, `.npmrc`, `.netrc`, `.git-credentials`, private keys/certificates) block a turn from being auto-committed. Example/template files are allowed.
- Binary, oversized, submodule and other unsafe changes are skipped rather than partially committed.
- Auto-judge input is limited to 100 eligible files and 400 KiB of diff text. Larger turns remain uncommitted and are recorded as skipped.
- Auto-commit is refused without a configured, currently available DSH model and a Git author identity in the repository.
- Tokens are stored through DSH's credentials service, not in Auto Git's JSON state. They are never shown again or included in the judge prompt. The judge sees fixed rules, changed paths/stats and diff text only (no chat transcript or tool logs).

## Install for local development

Requirements: DSH >= 0.2.3, Node.js, and `git` on PATH.

```powershell
npm install
npm run typecheck
npm test
npm run build
```

The package builds `index.js` and `client.js`. Install it into the DSH desktop profile as a local plugin bundle through the Plugin Manager, or from a shell with the DSH safe tooling available. For a manual local link, the bundle lives at `link:C:/Users/osman_lam/Projects/Basic/dsh-auto-git` in this machine's desktop profile.

After replacing a running plugin's client code, refresh the DSH page so the browser picks up the new `client.js` and the host picks up the new `index.js`. A plugin update does not modify the active chat conversation.

## Use

1. Open a chat in a folder that is already a Git repository with at least one commit. The project is discovered from the chat's working directory.
2. Open **Plugins → Auto Git** (or click **Auto Git** in the conversation header for quick controls). If this chat's folder is not a Git repository yet, use **Set up Git repository** in the quick control: enter a repository name, choose **Private** or **Public**, choose or type the branch (default `dev`), pick a detected account or add one, then choose a model and its reasoning effort. Starting setup initializes Git, commits the folder's eligible files, creates the empty remote repository, pushes it and marks the branch as tracked. Auto-commit follows once setup succeeds and a model is available.
3. In **Overview**, enable this project and choose its tracked branch. The **Settings** button inside the header **Auto Git** popover also opens in-place settings for the branch, Git accounts and push targets; choosing a different local branch switches to it when the working tree is clean. Turning a project on also resumes the global master switch when it was paused; turning the master switch off pauses every project until a project is turned on again.
4. In **Model**, choose an existing DSH provider/model for the hidden commit-value judgment, and optionally pick its reasoning effort (or leave **Model default**). The onboarding dialog also offers effort when the chosen model supports it.
5. In **Push targets**, add Git accounts (token and optional self-hosted server URL), load repositories, and add the targets for this project. Mark only the targets that should receive automatic pushes.
6. In **Overview**, turn on **Auto-commit valuable changes** and optionally **Auto-push after valuable commits**. Both are separate from the master/project switches.
7. Work normally. After a completed top-level turn, Auto Git either skips it or commits the eligible changes and pushes to auto-push targets. Results stay in the panel and header quick control.

### Provider notes

- **GitHub:** a classic token with `repo`, or a fine-grained token with repository contents write. Auto-creating a private repository additionally needs repository creation permission (Administration write on its account).
- **GitLab:** a personal access token with `api` scope for API listing/creation; self-hosted URLs are supported. For an existing repository the target's push URL is the configured server origin plus the project path.
- **Gitea:** a token with repository read/write permission. Auto-create needs repository creation rights. Use the instance's HTTPS server URL.
- **Generic Git (HTTPS):** existing repository URLs only; no API listing or auto-create. Username and token/password are required for push. Plain HTTP is accepted only for localhost.

### Limits

- One tracked branch per project. Switching to another local branch updates the tracked branch once checkout succeeds; if you check out a branch outside Auto Git, it pauses until you rebind or return to that branch.
- Auto-create targets work on any valid tracked branch. The new repository's initial push and default branch use that tracked branch; an existing repository is never renamed and its default branch is not changed.
- Create-on-first-push is only performed on a push (automatic or manual), not at the moment you add the target.
- A lost network response during create can leave a target pending; check the provider before retrying that repository name.
- History keeps up to 500 records locally.

## Verification

- `npm test`: 40 unit and integration tests covering Git guards, isolated commits, sensitive-file blocking, hidden judge parsing/retries (including reasoning effort), providers, multi-target pushes, switches, aborted/subagent turns, repository onboarding (including a chosen non-`dev` branch), clean-worktree branch switching, local account detection, reasoning-effort selection, and provider account flows.
- `npm run typecheck` and `npm run build`: TypeScript and bundle checks.
- Live verification was performed on 2026-12-21 using the `osman3n` GitHub account: an empty private test repository was created through the plugin service, an initial commit was pushed from `dev`, and GitHub confirmed `private: true` and `defaultBranch: "dev"`. The resulting test repository was [`osman3n/dsh-auto-git-test-mxwuct6b`](https://github.com/osman3n/dsh-auto-git-test-mxwuct6b).

## Layout

- `src/service.ts`: per-project state machine, turn capture, guarded commits, target pushes, create-on-first-push.
- `src/git.ts`: Git command wrappers with isolated index and askpass-based push.
- `src/judge.ts`: hidden model call, strict decision parsing, no main-chat coupling.
- `src/providers.ts`: GitHub/GitLab/Gitea API adapters and empty private repository creation/finalization.
- `src/policy.ts`: sensitive-path, diff and generic URL policy.
- `src/store.ts`: validated JSON persistence in the profile data directory.
- `src/manifest.ts`: host Typert manifest and browser contribution descriptor.
- `src/client/`: React UI and bilingual copy.
- `docs/superpowers/specs/2026-12-21-dsh-auto-git-design.md`: approved design specification.

## License

MIT
