window.__ModuleLoader__.load({
  id: "@osman3n/dsh-auto-git",
  factory(require) {
"use strict";
var __AUTO_GIT_EXPORT__ = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client/app.ts
  var app_exports = {};
  __export(app_exports, {
    apply: () => apply,
    inject: () => inject
  });

  // src/manifest.ts
  var PACKAGE_NAME = "@osman3n/dsh-auto-git";
  var NS = "autoGit";
  var REMOTE_METHODS = [
    "getState",
    "history",
    "setMaster",
    "setModel",
    "addAccount",
    "refreshLocalAccounts",
    "updateAccountToken",
    "deleteAccount",
    "reposForAccount",
    "addTargets",
    "addCreateTarget",
    "setTargetAutoPush",
    "removeTarget",
    "toggleProject",
    "setProjectOptions",
    "setProjectAccounts",
    "chooseDestination",
    "bindCurrentBranch",
    "listBranches",
    "switchBranch",
    "createBranch",
    "removeProject",
    "adoptProject",
    "setupRepository",
    "pushNow"
  ];
  var identity = {
    parse(value) {
      return value;
    }
  };
  function codec(typeSymbol) {
    return {
      mode: "strict",
      typeSymbol,
      create: () => identity
    };
  }
  var REMOTE_INVOCATIONS = Object.freeze(
    REMOTE_METHODS.map((method) => ({
      id: `${PACKAGE_NAME}#${NS}/${method}`,
      service: NS,
      namespace: NS,
      method,
      invocation: { kind: "direct" },
      parameters: [
        {
          name: "payload",
          wire: "payload",
          source: "json",
          acceptsUndefined: true,
          codec: codec(`${PACKAGE_NAME}#${NS}/${method}/payload`)
        }
      ],
      result: codec(`${PACKAGE_NAME}#${NS}/${method}/result`)
    }))
  );
  var TYPERT_MANIFEST = Object.freeze({
    package: PACKAGE_NAME,
    face: "host",
    schemas: [],
    invocations: REMOTE_INVOCATIONS,
    model: { services: [], events: [], objects: [] }
  });
  var CLIENT_CONTRIBUTION = Object.freeze({
    package: PACKAGE_NAME,
    descriptors: REMOTE_INVOCATIONS
  });

  // src/client/locales.ts
  var en = {
    brand: "Auto Git",
    subtitle: "Valuable-change commits, quietly kept out of your main chat.",
    tabOverview: "Overview",
    tabModel: "Model",
    tabTargets: "Push targets",
    tabActivity: "Activity",
    loading: "Loading Auto Git\u2026",
    refreshing: "Refreshing\u2026",
    refresh: "Refresh",
    fetch: "Fetch",
    fetching: "Fetching\u2026",
    retry: "Retry",
    dismiss: "Dismiss",
    confirm: "Confirm",
    cancel: "Cancel",
    save: "Save",
    project: "Project",
    projectPlaceholder: "No project selected",
    currentChatProject: "Current chat project",
    chooseProjectAria: "Choose Auto Git project",
    openProjectHint: "Open a chat in a Git repository to add that project here.",
    noProjectsTitle: "No Git project discovered yet",
    noProjectsBody: "Open a chat in a Git repository, then refresh. Auto Git only appears for projects used in DSH.",
    chooseProjectTitle: "Choose a project",
    chooseProjectBody: "Auto Git is managed per project. Pick one above, or open a chat in another Git repository.",
    forgottenTitle: "Auto Git was forgotten for this project",
    forgottenBody: "Its Auto Git settings were removed. The folder and Git repository were not changed. Adopt the project again to configure it.",
    adoptProject: "Adopt project",
    projectAdopted: "Project added again.",
    notGitTitle: "This folder is not a Git repository yet",
    notGitBody: "Create a new empty repository and push this folder there. Git is only initialized after you start this explicit setup.",
    repoSetupOpen: "Set up Git repository",
    repoSetupTitle: "Create a Git repository",
    repoSetupDesc: "Create a new repo and push this folder.",
    repoSetupAccountDesc: "Connect a Git account.",
    repoName: "Repository name",
    repoNamePreview: "New repository: {name}",
    repoBranch: "Branch",
    repoBranchPlaceholder: "dev",
    repoBranchHint: "New commits and automatic pushes use this branch.",
    repoBranchInvalid: "Enter a valid branch name without spaces or \u201C..\u201D.",
    repoVisibility: "Visibility",
    repoAccount: "Git account",
    repoNoAccounts: "No Git accounts found",
    repoAccountsChecking: "Checking local accounts\u2026",
    repoAddAccount: "Add account",
    repoModel: "Auto-commit model",
    repoModelPlaceholder: "Choose a model",
    repoNoModels: "No models available",
    repoModelOffHint: "Auto-commit stays off without a model.",
    repoEffort: "Auto-commit effort",
    repoEffortHint: "Higher effort can judge more carefully, but takes longer.",
    repoSetupSubmit: "Create & push",
    repoSettingUp: "Creating\u2026",
    repoSetupDone: "Repository created and initial files pushed.",
    repoSetupDoneNoModel: "Repository created and initial files pushed. Auto-commit stays off until you choose a model.",
    repoSetupPartialTitle: "First push still pending",
    repoSetupPartialDesc: "Local repository is ready, but the first push did not finish.",
    repoSetupPartialHint: "Fix the error and retry.",
    repoSetupRetryPush: "Retry push",
    closeDialog: "Close",
    quickConnectAria: "Set up Auto Git for this folder",
    master: "Master switch",
    masterHint: "One switch to pause or resume Auto Git for every project. It never interrupts the current chat.",
    masterOff: "Auto Git is off globally.",
    projectControl: "This project",
    switchOn: "On",
    switchOff: "Off",
    enableProject: "Enable for this project",
    disableProject: "Disable for this project",
    enableBlocked: "Cannot enable yet: ",
    trackedBranch: "Tracked branch",
    currentBranch: "Current branch",
    notOnBranch: "Not tracked yet",
    headCommit: "HEAD",
    detachedLabel: "detached HEAD",
    noHeadYet: "no commits yet",
    oneBranchHint: "Auto Git only works while the tracked branch is checked out. Other branches are ignored; when you switch back, it resumes.",
    bindBranch: "Track current branch",
    bindBlocked: "Cannot track this branch: ",
    autoCommit: "Auto-commit valuable changes",
    autoCommitHint: "An independent hidden model judges completed top-level turns. Ordinary or tiny edits stay uncommitted.",
    autoCommitNeedsModel: "Choose an available model first.",
    autoPush: "Auto-push after valuable commits",
    autoPushHint: "Only targets marked \u201CAuto-push\u201D receive automatic pushes. Everything else is pushed manually.",
    projectDisabled: "Enable this project to change these options.",
    status: "Status",
    status_off: "Off",
    status_paused: "Paused",
    status_observing: "Observing",
    status_judging: "Judging value",
    status_committing: "Committing",
    status_pushing: "Pushing",
    status_action_required: "Action required",
    status_not_git: "Not a Git repository",
    needsAttention: "Needs attention",
    warnings: "Notes",
    emptyReasons: "Nothing needs your attention.",
    "reason_master_off": "The Auto Git master switch is off.",
    "reason_project_off": "Auto Git is off for this project.",
    "reason_detached": "HEAD is detached. Check out the tracked local branch.",
    "reason_no_head": "This repository has no commit yet. Create the first commit with normal Git first.",
    "reason_no_active_branch": "No local branch is tracked yet. Enable the project or track the current branch.",
    "reason_branch_mismatch": "The tracked branch is not checked out. Switch back or track the current branch.",
    "reason_git_operation": "A Git merge, rebase, cherry-pick or similar operation is in progress.",
    "reason_auto_commit_off": "Auto-commit is off for this project.",
    "reason_model_missing": "No judgment model is selected.",
    "reason_model_unavailable": "The selected judgment model is unavailable.",
    "reason_missing_identity": "Git has no author identity configured for this repository.",
    "warning_auto_push_off": "Auto-push is off. Valuable commits will stay local until you push them manually.",
    "warning_no_auto_targets": "No target on a selected account is marked \u201CAuto-push\u201D. Valuable commits will wait for a manual push.",
    "warning_no_accounts_selected": "No Git account is selected for this project. Automatic pushes are skipped.",
    "warning_no_targets": "No push targets are configured yet.",
    "block_no_active_branch": "Track a local branch first.",
    "block_no_head": "Create the first commit with normal Git first.",
    "block_detached": "Check out a local branch first.",
    "block_branch_mismatch": "The tracked branch is not checked out.",
    "block_git_operation": "Finish the in-progress Git operation first.",
    "block_busy": "Auto Git is working on this project right now.",
    "modelTitle": "Judgment model",
    modelDescription: "Auto Git decides whether a completed turn is worth a commit in a separate, hidden call. Your main chat keeps its own model and never sees this prompt.",
    modelSelectLabel: "Model for commit decisions",
    modelEffortLabel: "Reasoning effort",
    modelEffortDefault: "Model default",
    modelEffortHint: "Higher effort can judge more carefully, but takes longer.",
    modelPlaceholder: "Choose a model",
    modelCurrentNone: "No model selected",
    modelCurrent: "Selected: ",
    modelMissingNotice: "No Auto Git model is selected. Choose one below to let valuable-change commits run.",
    modelUnavailableNotice: "The selected model is no longer available. Choose another.",
    modelNoModelsTitle: "No configured models are available",
    modelNoModelsBody: "Auto Git uses models already configured in DSH. Add or enable a provider/model in DSH settings, then choose Fetch. Auto Git never adds a provider or API key.",
    modelFetchAria: "Fetch available models",
    modelFetchHint: "Re-fetch the model list from your configured DSH providers.",
    modelSaved: "Judgment model saved.",
    modelAutoCommitOn: "Model saved and auto-commit enabled for this project.",
    modelOffHint: "Auto-commit will stay off for this project until you enable it in Overview.",
    modelPrivNote: "Only fixed commit rules, changed file paths/stats and the diff are sent to the judge. No chat transcript, tool logs, account credentials or tokens are sent.",
    targetsTitle: "Push targets & accounts",
    targetsDesc: "Connect Git accounts and choose where this project may push. Pushes run in the background; their progress and results stay outside the conversation.",
    accounts: "Git accounts",
    accountsEmpty: "No accounts yet. Add one to list or create repositories.",
    accountTokenHint: "Tokens are saved through DSH\u2019s credentials service and are never shown again. Use the least permission that can push to the selected repositories.",
    addAccount: "Add a Git account",
    platform: "Platform",
    platform_github: "GitHub",
    platform_gitlab: "GitLab",
    platform_gitea: "Gitea",
    platform_generic: "Generic Git (HTTPS)",
    accountLabel: "Label (optional)",
    serverUrl: "Server URL",
    serverUrlPlaceholderGitHub: "https://github.com",
    serverUrlPlaceholderGitLab: "https://gitlab.com",
    serverUrlPlaceholderGitea: "https://gitea.example.com",
    serverUrlHint: "HTTPS URL of your Git host. Leave empty for the default.",
    username: "Username",
    usernameOptional: "Username (optional)",
    usernameHintGeneric: "Required for generic HTTPS Git. Provider accounts learn their username from the token.",
    token: "Personal access token / password",
    tokenPlaceholder: "Paste a token with repository write access",
    addAccountButton: "Verify and add account",
    addingAccount: "Verifying account\u2026",
    accountAdded: "Account added.",
    accountTokenHelp_github: "Use a token that can push repositories. To create repositories automatically, it also needs permission to create repositories (Administration: write for fine-grained tokens, or repo scope for classic tokens).",
    accountTokenHelp_gitlab: "Use a personal access token with the api scope so Auto Git can push and, if selected, create a project.",
    accountTokenHelp_gitea: "Use a token with repository read and write access. Creating a repository also needs repository creation rights.",
    accountTokenHelp_generic: "Use a username and an HTTPS token or password that can push to your existing repositories. Generic hosts cannot list or create repositories.",
    accountDelete: "Delete account",
    accountDeleteConfirm: "Delete this account and all of its targets? Saved settings will be removed; repositories on the Git host are untouched.",
    accountDeleted: "Account removed.",
    replaceToken: "Replace token",
    newToken: "New token",
    saveToken: "Save token",
    tokenUpdated: "Token updated.",
    targetsProject: "Targets for this project",
    targetsEmpty: "No push targets yet. Add a repository below.",
    autoPushTarget: "Auto-push",
    manualPushTag: "Manual",
    targetPendingRepo: "Repo will be created on first push",
    targetCreatedRepo: "Repo created",
    targetCreatedPushPending: "Repo created; first push pending",
    targetLink: "Open repository",
    targetLastPushed: "Last pushed commit: ",
    targetRemove: "Remove",
    targetRemoveConfirm: "Remove this target? The repository on the Git host is not changed.",
    targetAutoPushOn: "Target will auto-push after valuable commits.",
    targetAutoPushOff: "Target will push only when you select it and press Push now.",
    targetAdded: "Target added.",
    targetRemoved: "Target removed.",
    manualTitle: "Manual push",
    manualHint: "Manual push only sends the tracked branch\u2019s latest commit to repositories on the project\u2019s selected accounts. This works even when Auto Git is off.",
    selectTargets: "Select targets to push",
    noTargetsManual: "Add a target first.",
    manualReadyBlocked: "Manual push unavailable: ",
    manualBusy: "Wait for the running Auto Git task to finish.",
    pushNow: "Push now",
    pushSelectedCount: "Push selected",
    pushSending: "Pushing\u2026",
    pushResult_synced: "Synced",
    pushResult_failed: "Failed",
    pushResult_cancelled: "Cancelled",
    pushResult_not_ready: "Not ready",
    pushDone: "Manual push finished.",
    pushPartial: "Some targets failed. They remain selected so you can retry them.",
    pushTargetsAria: "Select push target ",
    wizardTitle: "Add push targets",
    wizardAccount: "Account",
    wizardNoAccount: "Add a Git account above first.",
    wizardGenericHint: "Enter existing repository HTTPS URLs, one per line. Generic Git does not list repositories or create them automatically.",
    genericUrls: "Repository URLs",
    genericUrlsPlaceholder: "https://git.example.com/team/app.git\nhttps://git.example.com/team/docs.git",
    loadRepos: "Load repositories",
    loadingRepos: "Loading\u2026",
    reposLoaded: "Repositories loaded.",
    reposEmpty: "No repositories found.",
    repoSearch: "Filter",
    repoSearchPlaceholder: "owner/name",
    reposShowing: "Showing the first 200 matches. Refine the filter to see more.",
    repoPrivate: "Private",
    repoPublic: "Public",
    addSelected: "Add selected repositories",
    createTitle: "Create a repository on first push",
    createHintGitHub: "Creates the repository on first push. Token needs permission to create repositories.",
    createHintGitLab: "Creates the project on first push. Token needs the api scope.",
    createHintGitea: "Creates the repository on first push. Token needs repository creation rights.",
    createRepoName: "Repository name",
    createRepoNameHint: "Letters, digits, dot, underscore and hyphen; no .git suffix.",
    createButton: "Create repo",
    createTargetAdded: "Private repo will be created on first push.",
    createPublicTargetAdded: "Public repo will be created on first push.",
    creatingTarget: "Saving target\u2026",
    activityTitle: "Recent activity",
    activityDesc: "Commit history for this project, including skipped turns and manual pushes. Up to 500 records are kept locally.",
    activityEmpty: "No Auto Git activity for this project yet.",
    loadMore: "Load more",
    activityStatus_committed: "Committed",
    activityStatus_skipped: "Skipped",
    activityStatus_commit_failed: "Commit failed",
    activityStatus_error: "Error",
    activityStatus_manual_push: "Manual push",
    skip_not_valuable: "Not valuable enough",
    skip_files_limit: "File limit exceeded",
    skip_bytes_limit: "Size limit exceeded",
    skip_dirty_overlap: "Dirty-file overlap",
    skip_sensitive: "Sensitive file",
    skip_binary: "Binary file",
    skip_large: "Oversized file",
    skip_submodule: "Submodule changed",
    skip_changed: "Changed during commit",
    skip_branch: "Branch changed",
    skip_git_state: "Git state unsafe",
    skip_model_unavailable: "Model unavailable",
    skip_model_error: "Model error",
    skip_aborted: "Turn aborted",
    skip_no_summary: "No workspace summary",
    skip_no_changes: "No changes captured",
    skip_head_moved: "HEAD moved",
    skip_auto_disabled: "Auto Git was switched off",
    skip_fatal: "Processing failed",
    filesChanged: "Files",
    pushOutcomes: "Push results",
    removeProject: "Forget project",
    removeProjectConfirm: "Forget Auto Git settings for this project? The folder and repository are not deleted.",
    projectRemoved: "Project forgotten.",
    quickAria: "Auto Git quick switch",
    quickTitle: "Auto Git",
    quickOpenSettings: "Open Auto Git settings",
    quickSettingsButton: "Settings",
    quickSettingsTitle: "Settings",
    quickBranch: "Branch",
    quickBranchHint: "Switches your local branch.",
    quickLoadingBranches: "Loading branches\u2026",
    quickNoBranches: "No local branches",
    branchFetchAria: "Fetch local branches",
    branchFetchHint: "Re-read local branches from disk.",
    branchNew: "New branch",
    branchNewPlaceholder: "Branch name",
    branchNewCreate: "Create",
    branchCreated: "Branch {branch} created.",
    quickAccountsTitle: "Git accounts",
    quickAccountsEmpty: "No accounts yet.",
    accountSelectHint: "Tick accounts to push to. Pick a repository for each.",
    accountNotSelectedTag: "Not used",
    wizardNoSelectedAccount: "No account selected. Tick one above and pick its repository.",
    targetAccountNotSelected: "Account not selected \u2014 pushes skip this target.",
    destinationPick: "Repository for",
    destinationHint: "Push destination for this account.",
    destinationExisting: "Repositories",
    destinationUseRepo: "Use",
    destinationRefreshRepos: "Refresh",
    destinationUseUrls: "Use",
    destinationChosen: "Repository added.",
    destinationNeedBranch: "Track a local branch first.",
    quickReposTitle: "Repositories",
    quickReposEmpty: "No repositories yet.",
    quickAddAccount: "Add account",
    quickAccountLabel: "Label",
    quickToken: "Token",
    quickTokenPlaceholder: "Paste token",
    quickAccountDeleteConfirm: "Remove account and its targets?",
    quickTargetDeleteConfirm: "Remove this target?",
    quickAddRepository: "Add repository",
    quickReposNone: "No matches.",
    quickAddSelected: "Add selected",
    quickCreateNew: "Create new",
    quickCreateButton: "Create repo",
    quickHint: "Quick control for this chat\u2019s project. Changes never appear in the conversation.",
    quickNoProject: "Open a chat in a Git repository to use Auto Git.",
    quickNotGit: "This chat\u2019s folder is not a Git repository.",
    quickForgotten: "Auto Git was forgotten for this project. Adopt it again in Plugins \u2192 Auto Git.",
    quickEnableBlocked: "Cannot enable: ",
    quickStatus: "Quick status: ",
    err_unknown: "Something went wrong. Refresh and try again.",
    err_busy: "Wait for the running Auto Git task to finish.",
    err_model_missing: "Choose a judgment model first.",
    err_model_unavailable: "The selected judgment model is unavailable. Choose another.",
    err_model_not_found: "That model is not configured in DSH right now.",
    err_reasoning_effort_not_supported: "That reasoning effort is not supported by the selected model.",
    err_invalid_branch: "Enter a valid branch name without spaces or \u201C..\u201D.",
    err_no_head: "This repository has no commit yet. Create the first commit with normal Git first.",
    err_detached: "Detached HEAD cannot be tracked. Check out a local branch first.",
    err_git_operation: "Finish the in-progress Git operation first.",
    err_branch_mismatch: "The tracked branch is not checked out.",
    err_branch_not_found: "That local branch no longer exists.",
    err_branch_exists: "A local branch with that name already exists.",
    err_branch_create_failed: "Could not create the branch. Check the name and Git status.",
    err_dirty_worktree: "Commit or stash local changes before switching branches.",
    err_branch_switch_failed: "Could not switch branches. Check Git status and try again.",
    err_no_active_branch: "This project has no tracked branch yet.",
    err_create_unsupported: "Generic Git targets must point to existing repositories.",
    err_target_exists: "That repository is already a target of this project.",
    err_token_required: "A token is required.",
    err_invalid_token: "The token is not valid.",
    err_invalid_platform: "Choose GitHub, GitLab, Gitea or Generic Git.",
    err_username_required: "An HTTPS username is required for a generic Git host.",
    err_no_targets: "Select at least one target.",
    err_too_many_targets: "Too many targets selected at once.",
    err_token_missing: "The saved token is missing. Replace the account token.",
    err_account_mismatch: "That token belongs to another account. Add it as a separate account.",
    err_account_not_found: "That account no longer exists.",
    err_project_not_found: "That project is no longer configured.",
    err_target_not_found: "That target no longer exists.",
    err_invalid_name: "Use letters, digits, dot, underscore and hyphen only (no .git suffix).",
    err_account_not_selected: "This repository\u2019s account is not selected for this project.",
    err_credentials_unavailable: "DSH\u2019s credentials service is unavailable.",
    err_credential_write_failed: "Could not save the token in DSH credentials.",
    err_credential_read_failed: "Could not read the saved token from DSH credentials.",
    err_credential_delete_failed: "Could not delete the saved token from DSH credentials.",
    err_llm_unavailable: "The model service is unavailable. Check the selected model.",
    err_unsupported: "This operation is not supported for that account.",
    err_invalid_input: "Some input is missing or invalid.",
    err_account_validation_failed: "The provider rejected this account or token.",
    err_llm_timeout: "The judgment model took too long to answer. Nothing was committed.",
    err_judge_timeout: "The judgment model took too long to answer. Nothing was committed."
  };
  var zh = {
    brand: "Auto Git \u81EA\u52A8 Git",
    subtitle: "\u53EA\u63D0\u4EA4\u6709\u4EF7\u503C\u7684\u6539\u52A8\uFF0C\u5B89\u9759\u5730\u5728\u4E3B\u5BF9\u8BDD\u4E4B\u5916\u5B8C\u6210\u3002",
    tabOverview: "\u6982\u89C8",
    tabModel: "\u6A21\u578B",
    tabTargets: "\u63A8\u9001\u76EE\u6807",
    tabActivity: "\u6D3B\u52A8",
    loading: "\u6B63\u5728\u52A0\u8F7D Auto Git\u2026",
    refreshing: "\u6B63\u5728\u5237\u65B0\u2026",
    refresh: "\u5237\u65B0",
    fetch: "\u83B7\u53D6",
    fetching: "\u83B7\u53D6\u4E2D\u2026",
    retry: "\u91CD\u8BD5",
    dismiss: "\u5173\u95ED",
    confirm: "\u786E\u8BA4",
    cancel: "\u53D6\u6D88",
    save: "\u4FDD\u5B58",
    project: "\u9879\u76EE",
    projectPlaceholder: "\u672A\u9009\u62E9\u9879\u76EE",
    currentChatProject: "\u5F53\u524D\u5BF9\u8BDD\u6240\u5728\u9879\u76EE",
    chooseProjectAria: "\u9009\u62E9 Auto Git \u9879\u76EE",
    openProjectHint: "\u5728 Git \u4ED3\u5E93\u4E2D\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD\uFF0C\u5373\u53EF\u628A\u8BE5\u9879\u76EE\u52A0\u5165\u8FD9\u91CC\u3002",
    noProjectsTitle: "\u8FD8\u6CA1\u6709\u53D1\u73B0 Git \u9879\u76EE",
    noProjectsBody: "\u8BF7\u5148\u5728 Git \u4ED3\u5E93\u4E2D\u6253\u5F00\u5BF9\u8BDD\uFF0C\u7136\u540E\u5237\u65B0\u3002Auto Git \u53EA\u4F1A\u51FA\u73B0\u5728 DSH \u4E2D\u4F7F\u7528\u8FC7\u7684\u9879\u76EE\u91CC\u3002",
    chooseProjectTitle: "\u9009\u62E9\u4E00\u4E2A\u9879\u76EE",
    chooseProjectBody: "Auto Git \u6309\u9879\u76EE\u7BA1\u7406\u3002\u8BF7\u5728\u4E0A\u65B9\u9009\u62E9\uFF0C\u6216\u5728\u53E6\u4E00\u4E2A Git \u4ED3\u5E93\u4E2D\u6253\u5F00\u5BF9\u8BDD\u3002",
    forgottenTitle: "\u6B64\u9879\u76EE\u5DF2\u4ECE Auto Git \u4E2D\u79FB\u9664",
    forgottenBody: "\u6B64\u9879\u76EE\u7684 Auto Git \u8BBE\u7F6E\u5DF2\u5220\u9664\uFF0C\u6587\u4EF6\u5939\u548C Git \u4ED3\u5E93\u672C\u8EAB\u6CA1\u6709\u6539\u52A8\u3002\u518D\u6B21\u52A0\u5165\u5373\u53EF\u91CD\u65B0\u914D\u7F6E\u3002",
    adoptProject: "\u91CD\u65B0\u52A0\u5165\u9879\u76EE",
    projectAdopted: "\u9879\u76EE\u5DF2\u91CD\u65B0\u52A0\u5165\u3002",
    notGitTitle: "\u5F53\u524D\u6587\u4EF6\u5939\u8FD8\u4E0D\u662F Git \u4ED3\u5E93",
    notGitBody: "\u53EF\u4EE5\u65B0\u5EFA\u4E00\u4E2A\u7A7A\u4ED3\u5E93\u5E76\u628A\u5F53\u524D\u6587\u4EF6\u5939\u63A8\u9001\u4E0A\u53BB\u3002\u53EA\u6709\u5728\u4F60\u660E\u786E\u5F00\u59CB\u6B64\u8BBE\u7F6E\u6D41\u7A0B\u540E\uFF0CAuto Git \u624D\u4F1A\u521D\u59CB\u5316 Git\u3002",
    repoSetupOpen: "\u8BBE\u7F6E Git \u4ED3\u5E93",
    repoSetupTitle: "\u521B\u5EFA Git \u4ED3\u5E93",
    repoSetupDesc: "\u521B\u5EFA\u65B0\u4ED3\u5E93\u5E76\u63A8\u9001\u5F53\u524D\u6587\u4EF6\u5939\u3002",
    repoSetupAccountDesc: "\u8FDE\u63A5 Git \u8D26\u53F7\u3002",
    repoName: "\u4ED3\u5E93\u540D\u79F0",
    repoNamePreview: "\u65B0\u4ED3\u5E93\uFF1A{name}",
    repoBranch: "\u5206\u652F",
    repoBranchPlaceholder: "dev",
    repoBranchHint: "\u65B0\u63D0\u4EA4\u548C\u81EA\u52A8\u63A8\u9001\u90FD\u4F1A\u4F7F\u7528\u8FD9\u4E2A\u5206\u652F\u3002",
    repoBranchInvalid: "\u8BF7\u8F93\u5165\u6709\u6548\u7684\u5206\u652F\u540D\u79F0\uFF0C\u4E0D\u80FD\u542B\u7A7A\u683C\u6216\u201C..\u201D\u3002",
    repoVisibility: "\u53EF\u89C1\u6027",
    repoAccount: "Git \u8D26\u53F7",
    repoNoAccounts: "\u672A\u627E\u5230 Git \u8D26\u53F7",
    repoAccountsChecking: "\u6B63\u5728\u68C0\u67E5\u672C\u5730\u8D26\u53F7\u2026",
    repoAddAccount: "\u6DFB\u52A0\u8D26\u53F7",
    repoModel: "\u81EA\u52A8\u63D0\u4EA4\u6A21\u578B",
    repoModelPlaceholder: "\u9009\u62E9\u6A21\u578B",
    repoNoModels: "\u6682\u65E0\u53EF\u7528\u6A21\u578B",
    repoModelOffHint: "\u672A\u9009\u62E9\u6A21\u578B\u65F6\u4E0D\u4F1A\u81EA\u52A8\u63D0\u4EA4\u3002",
    repoEffort: "\u81EA\u52A8\u63D0\u4EA4\u5F3A\u5EA6",
    repoEffortHint: "\u66F4\u9AD8\u7684\u5F3A\u5EA6\u4F1A\u5224\u65AD\u5F97\u66F4\u7EC6\u81F4\uFF0C\u4F46\u8017\u65F6\u66F4\u957F\u3002",
    repoSetupSubmit: "\u521B\u5EFA\u5E76\u63A8\u9001",
    repoSettingUp: "\u6B63\u5728\u521B\u5EFA\u2026",
    repoSetupDone: "\u4ED3\u5E93\u5DF2\u521B\u5EFA\uFF0C\u521D\u59CB\u6587\u4EF6\u5DF2\u63A8\u9001\u3002",
    repoSetupDoneNoModel: "\u4ED3\u5E93\u5DF2\u521B\u5EFA\uFF0C\u521D\u59CB\u6587\u4EF6\u5DF2\u63A8\u9001\u3002\u9009\u62E9\u6A21\u578B\u4E4B\u524D\uFF0C\u81EA\u52A8\u63D0\u4EA4\u4F1A\u4FDD\u6301\u5173\u95ED\u3002",
    repoSetupPartialTitle: "\u9996\u6B21\u63A8\u9001\u5C1A\u672A\u5B8C\u6210",
    repoSetupPartialDesc: "\u672C\u5730\u4ED3\u5E93\u5DF2\u5C31\u7EEA\uFF0C\u4F46\u9996\u6B21\u63A8\u9001\u6CA1\u6709\u5B8C\u6210\u3002",
    repoSetupPartialHint: "\u89E3\u51B3\u9519\u8BEF\u540E\u91CD\u8BD5\u3002",
    repoSetupRetryPush: "\u91CD\u8BD5\u63A8\u9001",
    closeDialog: "\u5173\u95ED",
    quickConnectAria: "\u4E3A\u6B64\u6587\u4EF6\u5939\u8BBE\u7F6E Auto Git",
    master: "\u603B\u5F00\u5173",
    masterHint: "\u4E00\u4E2A\u5F00\u5173\u6682\u505C\u6216\u6062\u590D\u6240\u6709\u9879\u76EE\u7684 Auto Git\uFF0C\u4E0D\u4F1A\u6253\u65AD\u5F53\u524D\u5BF9\u8BDD\u3002",
    masterOff: "Auto Git \u5DF2\u5728\u5168\u5C40\u5173\u95ED\u3002",
    projectControl: "\u5F53\u524D\u9879\u76EE",
    switchOn: "\u5F00",
    switchOff: "\u5173",
    enableProject: "\u4E3A\u6B64\u9879\u76EE\u542F\u7528",
    disableProject: "\u4E3A\u6B64\u9879\u76EE\u505C\u7528",
    enableBlocked: "\u6682\u65F6\u65E0\u6CD5\u542F\u7528\uFF1A",
    trackedBranch: "\u8DDF\u8E2A\u5206\u652F",
    currentBranch: "\u5F53\u524D\u5206\u652F",
    notOnBranch: "\u5C1A\u672A\u8DDF\u8E2A",
    headCommit: "HEAD",
    detachedLabel: "\u5206\u79BB\u7684 HEAD",
    noHeadYet: "\u5C1A\u65E0\u63D0\u4EA4",
    oneBranchHint: "Auto Git \u53EA\u5728\u8DDF\u8E2A\u5206\u652F\u5904\u4E8E\u68C0\u51FA\u72B6\u6001\u65F6\u5DE5\u4F5C\u3002\u5176\u4ED6\u5206\u652F\u4F1A\u88AB\u5FFD\u7565\uFF1B\u5207\u56DE\u8DDF\u8E2A\u5206\u652F\u540E\u81EA\u52A8\u6062\u590D\u3002",
    bindBranch: "\u8DDF\u8E2A\u5F53\u524D\u5206\u652F",
    bindBlocked: "\u6682\u65F6\u65E0\u6CD5\u8DDF\u8E2A\u6B64\u5206\u652F\uFF1A",
    autoCommit: "\u81EA\u52A8\u63D0\u4EA4\u6709\u4EF7\u503C\u7684\u6539\u52A8",
    autoCommitHint: "\u7531\u4E00\u4E2A\u72EC\u7ACB\u7684\u9690\u85CF\u6A21\u578B\u5224\u65AD\u5DF2\u5B8C\u6210\u7684\u4E3B\u5BF9\u8BDD\u56DE\u5408\u3002\u666E\u901A\u6216\u5F88\u5C0F\u7684\u4FEE\u6539\u4E0D\u4F1A\u63D0\u4EA4\u3002",
    autoCommitNeedsModel: "\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A\u53EF\u7528\u6A21\u578B\u3002",
    autoPush: "\u6709\u4EF7\u503C\u63D0\u4EA4\u540E\u81EA\u52A8\u63A8\u9001",
    autoPushHint: "\u53EA\u6709\u6807\u8BB0\u4E3A\u201C\u81EA\u52A8\u63A8\u9001\u201D\u7684\u76EE\u6807\u4F1A\u6536\u5230\u81EA\u52A8\u63A8\u9001\uFF0C\u5176\u4ED6\u90FD\u9700\u8981\u624B\u52A8\u63A8\u9001\u3002",
    projectDisabled: "\u8BF7\u5148\u542F\u7528\u6B64\u9879\u76EE\uFF0C\u518D\u66F4\u6539\u8FD9\u4E9B\u9009\u9879\u3002",
    status: "\u72B6\u6001",
    status_off: "\u5DF2\u5173\u95ED",
    status_paused: "\u5DF2\u6682\u505C",
    status_observing: "\u89C2\u5BDF\u4E2D",
    status_judging: "\u5224\u65AD\u4EF7\u503C\u4E2D",
    status_committing: "\u63D0\u4EA4\u4E2D",
    status_pushing: "\u63A8\u9001\u4E2D",
    status_action_required: "\u9700\u8981\u5904\u7406",
    status_not_git: "\u4E0D\u662F Git \u4ED3\u5E93",
    needsAttention: "\u9700\u8981\u5904\u7406",
    warnings: "\u63D0\u793A",
    emptyReasons: "\u76EE\u524D\u6CA1\u6709\u9700\u8981\u5904\u7406\u7684\u4E8B\u9879\u3002",
    "reason_master_off": "Auto Git \u603B\u5F00\u5173\u5DF2\u5173\u95ED\u3002",
    "reason_project_off": "\u6B64\u9879\u76EE\u7684 Auto Git \u5DF2\u5173\u95ED\u3002",
    "reason_detached": "HEAD \u5904\u4E8E\u5206\u79BB\u72B6\u6001\uFF0C\u8BF7\u68C0\u51FA\u88AB\u8DDF\u8E2A\u7684\u672C\u5730\u5206\u652F\u3002",
    "reason_no_head": "\u4ED3\u5E93\u8FD8\u6CA1\u6709\u63D0\u4EA4\uFF0C\u8BF7\u5148\u7528\u666E\u901A Git \u521B\u5EFA\u9996\u4E2A\u63D0\u4EA4\u3002",
    "reason_no_active_branch": "\u8FD8\u6CA1\u6709\u7ED1\u5B9A\u672C\u5730\u5206\u652F\uFF0C\u8BF7\u542F\u7528\u9879\u76EE\u6216\u8DDF\u8E2A\u5F53\u524D\u5206\u652F\u3002",
    "reason_branch_mismatch": "\u88AB\u8DDF\u8E2A\u7684\u5206\u652F\u5F53\u524D\u6CA1\u6709\u68C0\u51FA\uFF0C\u8BF7\u5207\u56DE\u6216\u6539\u4E3A\u8DDF\u8E2A\u5F53\u524D\u5206\u652F\u3002",
    "reason_git_operation": "\u6709\u5408\u5E76\u3001\u53D8\u57FA\u3001cherry-pick \u7B49 Git \u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\u4E2D\u3002",
    "reason_auto_commit_off": "\u6B64\u9879\u76EE\u7684\u81EA\u52A8\u63D0\u4EA4\u5DF2\u5173\u95ED\u3002",
    "reason_model_missing": "\u5C1A\u672A\u9009\u62E9\u5224\u65AD\u6A21\u578B\u3002",
    "reason_model_unavailable": "\u6240\u9009\u7684\u5224\u65AD\u6A21\u578B\u5F53\u524D\u4E0D\u53EF\u7528\u3002",
    "reason_missing_identity": "\u6B64\u4ED3\u5E93\u6CA1\u6709\u914D\u7F6E Git \u4F5C\u8005\u4FE1\u606F\u3002",
    "warning_auto_push_off": "\u81EA\u52A8\u63A8\u9001\u5DF2\u5173\u95ED\uFF0C\u6709\u4EF7\u503C\u7684\u63D0\u4EA4\u4F1A\u7559\u5728\u672C\u5730\uFF0C\u7B49\u5F85\u624B\u52A8\u63A8\u9001\u3002",
    "warning_no_auto_targets": "\u6240\u9009\u8D26\u53F7\u4E0B\u6CA1\u6709\u6807\u8BB0\u4E3A\u201C\u81EA\u52A8\u63A8\u9001\u201D\u7684\u76EE\u6807\uFF0C\u6709\u4EF7\u503C\u7684\u63D0\u4EA4\u4F1A\u7B49\u5F85\u624B\u52A8\u63A8\u9001\u3002",
    "warning_no_accounts_selected": "\u6B64\u9879\u76EE\u6CA1\u6709\u9009\u62E9\u4EFB\u4F55 Git \u8D26\u53F7\uFF0C\u81EA\u52A8\u63A8\u9001\u4F1A\u88AB\u8DF3\u8FC7\u3002",
    "warning_no_targets": "\u8FD8\u6CA1\u6709\u914D\u7F6E\u63A8\u9001\u76EE\u6807\u3002",
    "block_no_active_branch": "\u8BF7\u5148\u8DDF\u8E2A\u4E00\u4E2A\u672C\u5730\u5206\u652F\u3002",
    "block_no_head": "\u8BF7\u5148\u7528\u666E\u901A Git \u521B\u5EFA\u9996\u4E2A\u63D0\u4EA4\u3002",
    "block_detached": "\u8BF7\u5148\u68C0\u51FA\u4E00\u4E2A\u672C\u5730\u5206\u652F\u3002",
    "block_branch_mismatch": "\u88AB\u8DDF\u8E2A\u7684\u5206\u652F\u5F53\u524D\u6CA1\u6709\u68C0\u51FA\u3002",
    "block_git_operation": "\u8BF7\u5148\u5B8C\u6210\u6B63\u5728\u8FDB\u884C\u7684 Git \u64CD\u4F5C\u3002",
    "block_busy": "Auto Git \u6B63\u5728\u5904\u7406\u6B64\u9879\u76EE\u3002",
    modelTitle: "\u5224\u65AD\u6A21\u578B",
    modelDescription: "Auto Git \u4F1A\u5728\u4E00\u6B21\u72EC\u7ACB\u3001\u9690\u85CF\u7684\u8C03\u7528\u91CC\u5224\u65AD\u672C\u8F6E\u6539\u52A8\u662F\u5426\u503C\u5F97\u63D0\u4EA4\u3002\u4E3B\u5BF9\u8BDD\u7EE7\u7EED\u4F7F\u7528\u81EA\u5DF1\u7684\u6A21\u578B\uFF0C\u4E5F\u770B\u4E0D\u5230\u8FD9\u6BB5\u5224\u65AD\u63D0\u793A\u3002",
    modelSelectLabel: "\u7528\u4E8E\u63D0\u4EA4\u5224\u65AD\u7684\u6A21\u578B",
    modelEffortLabel: "\u601D\u8003\u5F3A\u5EA6",
    modelEffortDefault: "\u6A21\u578B\u9ED8\u8BA4",
    modelEffortHint: "\u66F4\u9AD8\u7684\u5F3A\u5EA6\u4F1A\u5224\u65AD\u5F97\u66F4\u7EC6\u81F4\uFF0C\u4F46\u8017\u65F6\u66F4\u957F\u3002",
    modelPlaceholder: "\u9009\u62E9\u4E00\u4E2A\u6A21\u578B",
    modelCurrentNone: "\u5C1A\u672A\u9009\u62E9\u6A21\u578B",
    modelCurrent: "\u5F53\u524D\u9009\u62E9\uFF1A",
    modelMissingNotice: "\u5C1A\u672A\u9009\u62E9 Auto Git \u5224\u65AD\u6A21\u578B\u3002\u8BF7\u5728\u4E0B\u65B9\u9009\u62E9\uFF0C\u624D\u80FD\u8FDB\u884C\u6709\u4EF7\u503C\u7684\u81EA\u52A8\u63D0\u4EA4\u3002",
    modelUnavailableNotice: "\u6240\u9009\u5224\u65AD\u6A21\u578B\u5DF2\u4E0D\u53EF\u7528\uFF0C\u8BF7\u6539\u9009\u53E6\u4E00\u4E2A\u3002",
    modelNoModelsTitle: "\u6CA1\u6709\u53EF\u7528\u7684\u5DF2\u914D\u7F6E\u6A21\u578B",
    modelNoModelsBody: "Auto Git \u53EA\u4F7F\u7528 DSH \u5DF2\u914D\u7F6E\u7684\u6A21\u578B\u3002\u8BF7\u5148\u5728 DSH \u8BBE\u7F6E\u4E2D\u6DFB\u52A0\u6216\u542F\u7528\u63D0\u4F9B\u65B9/\u6A21\u578B\uFF0C\u7136\u540E\u70B9\u51FB\u201C\u83B7\u53D6\u201D\u3002Auto Git \u4E0D\u4F1A\u6DFB\u52A0\u63D0\u4F9B\u65B9\u6216 API Key\u3002",
    modelFetchAria: "\u91CD\u65B0\u83B7\u53D6\u53EF\u7528\u6A21\u578B",
    modelFetchHint: "\u91CD\u65B0\u4ECE\u5DF2\u914D\u7F6E\u7684 DSH \u63D0\u4F9B\u65B9\u83B7\u53D6\u6A21\u578B\u5217\u8868\u3002",
    modelSaved: "\u5224\u65AD\u6A21\u578B\u5DF2\u4FDD\u5B58\u3002",
    modelAutoCommitOn: "\u6A21\u578B\u5DF2\u4FDD\u5B58\uFF0C\u5E76\u5DF2\u4E3A\u6B64\u9879\u76EE\u5F00\u542F\u81EA\u52A8\u63D0\u4EA4\u3002",
    modelOffHint: "\u6B64\u9879\u76EE\u7684\u81EA\u52A8\u63D0\u4EA4\u4ECD\u4E3A\u5173\u95ED\uFF1B\u8BF7\u5230\u201C\u6982\u89C8\u201D\u91CC\u5F00\u542F\u3002",
    modelPrivNote: "\u5224\u65AD\u8BF7\u6C42\u53EA\u5305\u542B\u56FA\u5B9A\u7684\u63D0\u4EA4\u89C4\u5219\u3001\u53D8\u66F4\u6587\u4EF6\u8DEF\u5F84/\u7EDF\u8BA1\u548C diff\uFF1B\u4E0D\u4F1A\u53D1\u9001\u5BF9\u8BDD\u8BB0\u5F55\u3001\u5DE5\u5177\u65E5\u5FD7\u3001\u8D26\u53F7\u51ED\u636E\u6216\u4EE4\u724C\u3002",
    targetsTitle: "\u63A8\u9001\u76EE\u6807\u4E0E\u8D26\u53F7",
    targetsDesc: "\u8FDE\u63A5 Git \u8D26\u53F7\uFF0C\u9009\u62E9\u6B64\u9879\u76EE\u53EF\u4EE5\u63A8\u9001\u5230\u54EA\u91CC\u3002\u63A8\u9001\u5728\u540E\u53F0\u6267\u884C\uFF0C\u8FDB\u5EA6\u548C\u7ED3\u679C\u90FD\u7559\u5728\u5BF9\u8BDD\u4E4B\u5916\u3002",
    accounts: "Git \u8D26\u53F7",
    accountsEmpty: "\u8FD8\u6CA1\u6709\u8D26\u53F7\u3002\u6DFB\u52A0\u4E00\u4E2A\u540E\u624D\u80FD\u5217\u51FA\u6216\u521B\u5EFA\u4ED3\u5E93\u3002",
    accountTokenHint: "\u4EE4\u724C\u901A\u8FC7 DSH \u51ED\u636E\u670D\u52A1\u4FDD\u5B58\uFF0C\u4E4B\u540E\u4E0D\u518D\u663E\u793A\u3002\u8BF7\u53EA\u6388\u4E88\u63A8\u9001\u6240\u9009\u4ED3\u5E93\u6240\u9700\u7684\u6700\u5C0F\u6743\u9650\u3002",
    addAccount: "\u6DFB\u52A0 Git \u8D26\u53F7",
    platform: "\u5E73\u53F0",
    platform_github: "GitHub",
    platform_gitlab: "GitLab",
    platform_gitea: "Gitea",
    platform_generic: "\u901A\u7528 Git\uFF08HTTPS\uFF09",
    accountLabel: "\u6807\u7B7E\uFF08\u53EF\u9009\uFF09",
    serverUrl: "\u670D\u52A1\u5668 URL",
    serverUrlPlaceholderGitHub: "https://github.com",
    serverUrlPlaceholderGitLab: "https://gitlab.com",
    serverUrlPlaceholderGitea: "https://gitea.example.com",
    serverUrlHint: "Git \u4E3B\u673A\u7684 HTTPS \u5730\u5740\uFF1B\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4\u503C\u3002",
    username: "\u7528\u6237\u540D",
    usernameOptional: "\u7528\u6237\u540D\uFF08\u53EF\u9009\uFF09",
    usernameHintGeneric: "\u901A\u7528 HTTPS Git \u5FC5\u586B\uFF1BGitHub\u3001GitLab\u3001Gitea \u4F1A\u4ECE\u4EE4\u724C\u83B7\u53D6\u7528\u6237\u540D\u3002",
    token: "\u4E2A\u4EBA\u8BBF\u95EE\u4EE4\u724C / \u5BC6\u7801",
    tokenPlaceholder: "\u7C98\u8D34\u6709\u4ED3\u5E93\u5199\u5165\u6743\u9650\u7684\u4EE4\u724C",
    addAccountButton: "\u9A8C\u8BC1\u5E76\u6DFB\u52A0\u8D26\u53F7",
    addingAccount: "\u6B63\u5728\u9A8C\u8BC1\u8D26\u53F7\u2026",
    accountAdded: "\u8D26\u53F7\u5DF2\u6DFB\u52A0\u3002",
    accountTokenHelp_github: "\u4EE4\u724C\u9700\u8981\u80FD\u63A8\u9001\u4ED3\u5E93\u3002\u82E5\u8981\u81EA\u52A8\u521B\u5EFA\u4ED3\u5E93\uFF0C\u8FD8\u9700\u8981\u521B\u5EFA\u4ED3\u5E93\u7684\u6743\u9650\uFF08\u7EC6\u7C92\u5EA6\u4EE4\u724C\u7684 Administration: write\uFF0C\u6216\u7ECF\u5178\u4EE4\u724C\u7684 repo \u8303\u56F4\uFF09\u3002",
    accountTokenHelp_gitlab: "\u8BF7\u4F7F\u7528\u5E26 api \u8303\u56F4\u7684\u4E2A\u4EBA\u8BBF\u95EE\u4EE4\u724C\uFF0CAuto Git \u624D\u80FD\u63A8\u9001\uFF0C\u5E76\u5728\u9700\u8981\u65F6\u521B\u5EFA\u9879\u76EE\u3002",
    accountTokenHelp_gitea: "\u8BF7\u4F7F\u7528\u5177\u6709\u4ED3\u5E93\u8BFB\u5199\u6743\u9650\u7684\u4EE4\u724C\uFF1B\u521B\u5EFA\u4ED3\u5E93\u8FD8\u9700\u8981\u521B\u5EFA\u4ED3\u5E93\u7684\u6743\u9650\u3002",
    accountTokenHelp_generic: "\u586B\u5199\u7528\u6237\u540D\uFF0C\u4EE5\u53CA\u53EF\u63A8\u9001\u73B0\u6709\u4ED3\u5E93\u7684 HTTPS \u4EE4\u724C\u6216\u5BC6\u7801\u3002\u901A\u7528\u4E3B\u673A\u4E0D\u652F\u6301\u5217\u51FA\u6216\u521B\u5EFA\u4ED3\u5E93\u3002",
    accountDelete: "\u5220\u9664\u8D26\u53F7",
    accountDeleteConfirm: "\u5220\u9664\u8FD9\u4E2A\u8D26\u53F7\u53CA\u5176\u6240\u6709\u76EE\u6807\uFF1F\u53EA\u4F1A\u79FB\u9664\u672C\u5730\u914D\u7F6E\uFF0CGit \u4E3B\u673A\u4E0A\u7684\u4ED3\u5E93\u4E0D\u4F1A\u88AB\u6539\u52A8\u3002",
    accountDeleted: "\u8D26\u53F7\u5DF2\u79FB\u9664\u3002",
    replaceToken: "\u66FF\u6362\u4EE4\u724C",
    newToken: "\u65B0\u4EE4\u724C",
    saveToken: "\u4FDD\u5B58\u4EE4\u724C",
    tokenUpdated: "\u4EE4\u724C\u5DF2\u66F4\u65B0\u3002",
    targetsProject: "\u6B64\u9879\u76EE\u7684\u63A8\u9001\u76EE\u6807",
    targetsEmpty: "\u8FD8\u6CA1\u6709\u63A8\u9001\u76EE\u6807\uFF0C\u8BF7\u5728\u4E0B\u65B9\u6DFB\u52A0\u4ED3\u5E93\u3002",
    autoPushTarget: "\u81EA\u52A8\u63A8\u9001",
    manualPushTag: "\u624B\u52A8",
    targetPendingRepo: "\u9996\u6B21\u63A8\u9001\u65F6\u521B\u5EFA\u4ED3\u5E93",
    targetCreatedRepo: "\u4ED3\u5E93\u5DF2\u521B\u5EFA",
    targetCreatedPushPending: "\u4ED3\u5E93\u5DF2\u521B\u5EFA\uFF0C\u7B49\u5F85\u9996\u6B21\u63A8\u9001",
    targetLink: "\u6253\u5F00\u4ED3\u5E93",
    targetLastPushed: "\u4E0A\u6B21\u63A8\u9001\u7684\u63D0\u4EA4\uFF1A",
    targetRemove: "\u79FB\u9664",
    targetRemoveConfirm: "\u79FB\u9664\u8FD9\u4E2A\u63A8\u9001\u76EE\u6807\uFF1FGit \u4E3B\u673A\u4E0A\u7684\u4ED3\u5E93\u4E0D\u4F1A\u88AB\u6539\u52A8\u3002",
    targetAutoPushOn: "\u76EE\u6807\u4F1A\u5728\u6709\u4EF7\u503C\u7684\u63D0\u4EA4\u540E\u81EA\u52A8\u63A8\u9001\u3002",
    targetAutoPushOff: "\u76EE\u6807\u53EA\u4F1A\u5728\u4F60\u52FE\u9009\u5E76\u70B9\u51FB\u201C\u7ACB\u5373\u63A8\u9001\u201D\u65F6\u6536\u5230\u63A8\u9001\u3002",
    targetAdded: "\u63A8\u9001\u76EE\u6807\u5DF2\u6DFB\u52A0\u3002",
    targetRemoved: "\u63A8\u9001\u76EE\u6807\u5DF2\u79FB\u9664\u3002",
    manualTitle: "\u624B\u52A8\u63A8\u9001",
    manualHint: "\u624B\u52A8\u63A8\u9001\u53EA\u628A\u88AB\u8DDF\u8E2A\u5206\u652F\u7684\u6700\u65B0\u63D0\u4EA4\u53D1\u9001\u5230\u9879\u76EE\u6240\u9009\u8D26\u53F7\u4E0B\u7684\u4ED3\u5E93\u3002\u5373\u4F7F Auto Git \u5173\u95ED\u4E5F\u53EF\u4F7F\u7528\u3002",
    selectTargets: "\u9009\u62E9\u8981\u63A8\u9001\u7684\u76EE\u6807",
    noTargetsManual: "\u8BF7\u5148\u6DFB\u52A0\u4E00\u4E2A\u63A8\u9001\u76EE\u6807\u3002",
    manualReadyBlocked: "\u6682\u65F6\u65E0\u6CD5\u624B\u52A8\u63A8\u9001\uFF1A",
    manualBusy: "\u8BF7\u7B49\u5F85\u6B63\u5728\u8FD0\u884C\u7684 Auto Git \u4EFB\u52A1\u7ED3\u675F\u3002",
    pushNow: "\u7ACB\u5373\u63A8\u9001",
    pushSelectedCount: "\u63A8\u9001\u6240\u9009\u76EE\u6807",
    pushSending: "\u6B63\u5728\u63A8\u9001\u2026",
    pushResult_synced: "\u5DF2\u540C\u6B65",
    pushResult_failed: "\u5931\u8D25",
    pushResult_cancelled: "\u5DF2\u53D6\u6D88",
    pushResult_not_ready: "\u672A\u5C31\u7EEA",
    pushDone: "\u624B\u52A8\u63A8\u9001\u5DF2\u5B8C\u6210\u3002",
    pushPartial: "\u90E8\u5206\u76EE\u6807\u5931\u8D25\u3002\u5B83\u4EEC\u4ECD\u88AB\u9009\u4E2D\uFF0C\u65B9\u4FBF\u4F60\u4FEE\u590D\u540E\u91CD\u8BD5\u3002",
    pushTargetsAria: "\u9009\u62E9\u63A8\u9001\u76EE\u6807 ",
    wizardTitle: "\u6DFB\u52A0\u63A8\u9001\u76EE\u6807",
    wizardAccount: "\u8D26\u53F7",
    wizardNoAccount: "\u8BF7\u5148\u5728\u4E0A\u65B9\u6DFB\u52A0\u4E00\u4E2A Git \u8D26\u53F7\u3002",
    wizardGenericHint: "\u6BCF\u884C\u586B\u5199\u4E00\u4E2A\u5DF2\u5B58\u5728\u4ED3\u5E93\u7684 HTTPS \u5730\u5740\u3002\u901A\u7528 Git \u4E0D\u4F1A\u5217\u51FA\u4ED3\u5E93\uFF0C\u4E5F\u4E0D\u4F1A\u81EA\u52A8\u521B\u5EFA\u4ED3\u5E93\u3002",
    genericUrls: "\u4ED3\u5E93 URL",
    genericUrlsPlaceholder: "https://git.example.com/team/app.git\nhttps://git.example.com/team/docs.git",
    loadRepos: "\u52A0\u8F7D\u4ED3\u5E93\u5217\u8868",
    loadingRepos: "\u52A0\u8F7D\u4E2D\u2026",
    reposLoaded: "\u4ED3\u5E93\u5DF2\u52A0\u8F7D\u3002",
    reposEmpty: "\u672A\u627E\u5230\u4ED3\u5E93\u3002",
    repoSearch: "\u7B5B\u9009",
    repoSearchPlaceholder: "owner/name",
    reposShowing: "\u53EA\u663E\u793A\u524D 200 \u4E2A\u5339\u914D\u9879\uFF1B\u7EE7\u7EED\u8F93\u5165\u53EF\u7F29\u5C0F\u8303\u56F4\u3002",
    repoPrivate: "\u79C1\u6709",
    repoPublic: "\u516C\u5F00",
    addSelected: "\u6DFB\u52A0\u6240\u9009\u4ED3\u5E93",
    createTitle: "\u9996\u6B21\u63A8\u9001\u65F6\u521B\u5EFA\u4ED3\u5E93",
    createHintGitHub: "\u9996\u6B21\u63A8\u9001\u65F6\u5728 GitHub \u521B\u5EFA\u4ED3\u5E93\u3002\u4EE4\u724C\u9700\u8981\u521B\u5EFA\u4ED3\u5E93\u7684\u6743\u9650\u3002",
    createHintGitLab: "\u9996\u6B21\u63A8\u9001\u65F6\u5728 GitLab \u521B\u5EFA\u9879\u76EE\u3002\u4EE4\u724C\u9700\u8981 api \u8303\u56F4\u3002",
    createHintGitea: "\u9996\u6B21\u63A8\u9001\u65F6\u5728 Gitea \u521B\u5EFA\u4ED3\u5E93\u3002\u4EE4\u724C\u9700\u8981\u521B\u5EFA\u4ED3\u5E93\u7684\u6743\u9650\u3002",
    createRepoName: "\u4ED3\u5E93\u540D\u79F0",
    createRepoNameHint: "\u53EA\u80FD\u4F7F\u7528\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u70B9\u3001\u4E0B\u5212\u7EBF\u548C\u8FDE\u5B57\u7B26\uFF0C\u4E0D\u8981\u5E26 .git \u540E\u7F00\u3002",
    createButton: "\u521B\u5EFA\u4ED3\u5E93",
    createTargetAdded: "\u9996\u6B21\u63A8\u9001\u65F6\u4F1A\u521B\u5EFA\u79C1\u6709\u4ED3\u5E93\u3002",
    createPublicTargetAdded: "\u9996\u6B21\u63A8\u9001\u65F6\u4F1A\u521B\u5EFA\u516C\u5F00\u4ED3\u5E93\u3002",
    creatingTarget: "\u6B63\u5728\u4FDD\u5B58\u76EE\u6807\u2026",
    activityTitle: "\u6700\u8FD1\u6D3B\u52A8",
    activityDesc: "\u6B64\u9879\u76EE\u7684\u63D0\u4EA4\u5386\u53F2\uFF0C\u5305\u62EC\u8DF3\u8FC7\u5224\u65AD\u7684\u56DE\u5408\u548C\u624B\u52A8\u63A8\u9001\u3002\u672C\u5730\u6700\u591A\u4FDD\u7559 500 \u6761\u8BB0\u5F55\u3002",
    activityEmpty: "\u6B64\u9879\u76EE\u8FD8\u6CA1\u6709 Auto Git \u6D3B\u52A8\u8BB0\u5F55\u3002",
    loadMore: "\u52A0\u8F7D\u66F4\u591A",
    activityStatus_committed: "\u5DF2\u63D0\u4EA4",
    activityStatus_skipped: "\u5DF2\u8DF3\u8FC7",
    activityStatus_commit_failed: "\u63D0\u4EA4\u5931\u8D25",
    activityStatus_error: "\u51FA\u9519",
    activityStatus_manual_push: "\u624B\u52A8\u63A8\u9001",
    skip_not_valuable: "\u4EF7\u503C\u4E0D\u8DB3",
    skip_files_limit: "\u6587\u4EF6\u6570\u8D85\u9650",
    skip_bytes_limit: "\u4F53\u79EF\u8D85\u9650",
    skip_dirty_overlap: "\u4E0E\u5DF2\u6709\u672A\u63D0\u4EA4\u6539\u52A8\u91CD\u53E0",
    skip_sensitive: "\u654F\u611F\u6587\u4EF6",
    skip_binary: "\u4E8C\u8FDB\u5236\u6587\u4EF6",
    skip_large: "\u6587\u4EF6\u8FC7\u5927",
    skip_submodule: "\u5B50\u6A21\u5757\u53D8\u5316",
    skip_changed: "\u63D0\u4EA4\u671F\u95F4\u53D1\u751F\u53D8\u5316",
    skip_branch: "\u5206\u652F\u5DF2\u5207\u6362",
    skip_git_state: "Git \u72B6\u6001\u4E0D\u5B89\u5168",
    skip_model_unavailable: "\u6A21\u578B\u4E0D\u53EF\u7528",
    skip_model_error: "\u6A21\u578B\u9519\u8BEF",
    skip_aborted: "\u56DE\u5408\u4E2D\u6B62",
    skip_no_summary: "\u7F3A\u5C11\u5DE5\u4F5C\u533A\u6458\u8981",
    skip_no_changes: "\u672A\u6355\u83B7\u5230\u6539\u52A8",
    skip_head_moved: "HEAD \u5DF2\u79FB\u52A8",
    skip_auto_disabled: "Auto Git \u5DF2\u5173\u95ED",
    skip_fatal: "\u5904\u7406\u5931\u8D25",
    filesChanged: "\u6587\u4EF6",
    pushOutcomes: "\u63A8\u9001\u7ED3\u679C",
    removeProject: "\u5FD8\u8BB0\u9879\u76EE",
    removeProjectConfirm: "\u5FD8\u8BB0\u6B64\u9879\u76EE\u7684 Auto Git \u8BBE\u7F6E\uFF1F\u6587\u4EF6\u5939\u548C\u4ED3\u5E93\u4E0D\u4F1A\u88AB\u5220\u9664\u3002",
    projectRemoved: "\u9879\u76EE\u5DF2\u5FD8\u8BB0\u3002",
    quickAria: "Auto Git \u5FEB\u901F\u5F00\u5173",
    quickTitle: "Auto Git",
    quickOpenSettings: "\u6253\u5F00 Auto Git \u8BBE\u7F6E",
    quickSettingsButton: "\u8BBE\u7F6E",
    quickSettingsTitle: "\u8BBE\u7F6E",
    quickBranch: "\u5206\u652F",
    quickBranchHint: "\u4F1A\u5207\u6362\u5230\u8BE5\u672C\u5730\u5206\u652F\u3002",
    quickLoadingBranches: "\u6B63\u5728\u8BFB\u53D6\u5206\u652F\u2026",
    quickNoBranches: "\u6CA1\u6709\u672C\u5730\u5206\u652F",
    branchFetchAria: "\u91CD\u65B0\u83B7\u53D6\u672C\u5730\u5206\u652F",
    branchFetchHint: "\u91CD\u65B0\u4ECE\u672C\u5730\u4ED3\u5E93\u8BFB\u53D6\u5206\u652F\u5217\u8868\u3002",
    branchNew: "\u65B0\u5EFA\u5206\u652F",
    branchNewPlaceholder: "\u5206\u652F\u540D\u79F0",
    branchNewCreate: "\u521B\u5EFA",
    branchCreated: "\u5DF2\u521B\u5EFA\u5206\u652F {branch}\u3002",
    quickAccountsTitle: "Git \u8D26\u53F7",
    quickAccountsEmpty: "\u8FD8\u6CA1\u6709\u8D26\u53F7\u3002",
    accountSelectHint: "\u52FE\u9009\u8981\u63A8\u9001\u7684\u8D26\u53F7\uFF0C\u5E76\u4E3A\u6BCF\u4E2A\u8D26\u53F7\u9009\u62E9\u4ED3\u5E93\u3002",
    accountNotSelectedTag: "\u672A\u4F7F\u7528",
    wizardNoSelectedAccount: "\u672A\u9009\u62E9\u8D26\u53F7\u3002\u8BF7\u5728\u4E0A\u65B9\u52FE\u9009\u5E76\u9009\u62E9\u4ED3\u5E93\u3002",
    targetAccountNotSelected: "\u672A\u9009\u62E9\u8BE5\u8D26\u53F7\uFF0C\u63A8\u9001\u4F1A\u8DF3\u8FC7\u6B64\u76EE\u6807\u3002",
    destinationPick: "\u9009\u62E9\u4ED3\u5E93\uFF1A",
    destinationHint: "\u8BE5\u8D26\u53F7\u7684\u63A8\u9001\u76EE\u6807\u3002",
    destinationExisting: "\u4ED3\u5E93",
    destinationUseRepo: "\u4F7F\u7528",
    destinationRefreshRepos: "\u5237\u65B0",
    destinationUseUrls: "\u4F7F\u7528",
    destinationChosen: "\u5DF2\u6DFB\u52A0\u4ED3\u5E93\u3002",
    destinationNeedBranch: "\u8BF7\u5148\u8DDF\u8E2A\u672C\u5730\u5206\u652F\u3002",
    quickReposTitle: "\u4ED3\u5E93",
    quickReposEmpty: "\u8FD8\u6CA1\u6709\u4ED3\u5E93\u3002",
    quickAddAccount: "\u6DFB\u52A0\u8D26\u53F7",
    quickAccountLabel: "\u5907\u6CE8",
    quickToken: "\u4EE4\u724C",
    quickTokenPlaceholder: "\u7C98\u8D34\u4EE4\u724C",
    quickAccountDeleteConfirm: "\u5220\u9664\u8D26\u53F7\u53CA\u5176\u4ED3\u5E93\uFF1F",
    quickTargetDeleteConfirm: "\u79FB\u9664\u6B64\u4ED3\u5E93\uFF1F",
    quickAddRepository: "\u6DFB\u52A0\u4ED3\u5E93",
    quickReposNone: "\u6CA1\u6709\u5339\u914D\u7684\u4ED3\u5E93\u3002",
    quickAddSelected: "\u6DFB\u52A0\u6240\u9009",
    quickCreateNew: "\u65B0\u5EFA\u4ED3\u5E93",
    quickCreateButton: "\u521B\u5EFA\u4ED3\u5E93",
    quickHint: "\u5F53\u524D\u5BF9\u8BDD\u9879\u76EE\u7684\u5FEB\u6377\u63A7\u5236\u3002\u8FD9\u91CC\u7684\u6539\u52A8\u6C38\u8FDC\u4E0D\u4F1A\u51FA\u73B0\u5728\u5BF9\u8BDD\u4E2D\u3002",
    quickNoProject: "\u5728 Git \u4ED3\u5E93\u4E2D\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD\u540E\u5373\u53EF\u4F7F\u7528 Auto Git\u3002",
    quickNotGit: "\u5F53\u524D\u5BF9\u8BDD\u6240\u5728\u6587\u4EF6\u5939\u4E0D\u662F Git \u4ED3\u5E93\u3002",
    quickForgotten: "\u6B64\u9879\u76EE\u5DF2\u4ECE Auto Git \u4E2D\u79FB\u9664\u3002\u8BF7\u5728 \u63D2\u4EF6 \u2192 Auto Git \u4E2D\u91CD\u65B0\u52A0\u5165\u3002",
    quickEnableBlocked: "\u6682\u65F6\u65E0\u6CD5\u542F\u7528\uFF1A",
    quickStatus: "\u5FEB\u901F\u72B6\u6001\uFF1A",
    err_unknown: "\u51FA\u4E86\u70B9\u95EE\u9898\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002",
    err_busy: "\u8BF7\u7B49\u5F85\u6B63\u5728\u8FD0\u884C\u7684 Auto Git \u4EFB\u52A1\u7ED3\u675F\u3002",
    err_model_missing: "\u8BF7\u5148\u9009\u62E9\u5224\u65AD\u6A21\u578B\u3002",
    err_model_unavailable: "\u6240\u9009\u5224\u65AD\u6A21\u578B\u4E0D\u53EF\u7528\uFF0C\u8BF7\u6539\u9009\u53E6\u4E00\u4E2A\u3002",
    err_model_not_found: "\u8BE5\u6A21\u578B\u5F53\u524D\u672A\u5728 DSH \u4E2D\u914D\u7F6E\u3002",
    err_reasoning_effort_not_supported: "\u6240\u9009\u6A21\u578B\u4E0D\u652F\u6301\u8FD9\u4E2A\u601D\u8003\u5F3A\u5EA6\u3002",
    err_invalid_branch: "\u8BF7\u8F93\u5165\u6709\u6548\u7684\u5206\u652F\u540D\u79F0\uFF0C\u4E0D\u80FD\u542B\u7A7A\u683C\u6216\u201C..\u201D\u3002",
    err_no_head: "\u4ED3\u5E93\u8FD8\u6CA1\u6709\u63D0\u4EA4\uFF0C\u8BF7\u5148\u7528\u666E\u901A Git \u521B\u5EFA\u9996\u4E2A\u63D0\u4EA4\u3002",
    err_detached: "\u5206\u79BB\u7684 HEAD \u65E0\u6CD5\u8DDF\u8E2A\uFF0C\u8BF7\u5148\u68C0\u51FA\u672C\u5730\u5206\u652F\u3002",
    err_git_operation: "\u8BF7\u5148\u5B8C\u6210\u6B63\u5728\u8FDB\u884C\u7684 Git \u64CD\u4F5C\u3002",
    err_branch_mismatch: "\u88AB\u8DDF\u8E2A\u7684\u5206\u652F\u5F53\u524D\u6CA1\u6709\u68C0\u51FA\u3002",
    err_branch_not_found: "\u8BE5\u672C\u5730\u5206\u652F\u5DF2\u4E0D\u5B58\u5728\u3002",
    err_branch_exists: "\u8BE5\u672C\u5730\u5206\u652F\u5DF2\u5B58\u5728\u3002",
    err_branch_create_failed: "\u65E0\u6CD5\u521B\u5EFA\u5206\u652F\uFF0C\u8BF7\u68C0\u67E5\u5206\u652F\u540D\u79F0\u548C Git \u72B6\u6001\u3002",
    err_dirty_worktree: "\u5207\u6362\u5206\u652F\u524D\u8BF7\u5148\u63D0\u4EA4\u6216\u6682\u5B58\u672C\u5730\u6539\u52A8\u3002",
    err_branch_switch_failed: "\u65E0\u6CD5\u5207\u6362\u5206\u652F\uFF0C\u8BF7\u68C0\u67E5 Git \u72B6\u6001\u540E\u91CD\u8BD5\u3002",
    err_no_active_branch: "\u6B64\u9879\u76EE\u8FD8\u6CA1\u6709\u8DDF\u8E2A\u5206\u652F\u3002",
    err_create_unsupported: "\u901A\u7528 Git \u76EE\u6807\u5FC5\u987B\u6307\u5411\u5DF2\u6709\u4ED3\u5E93\u3002",
    err_target_exists: "\u8BE5\u4ED3\u5E93\u5DF2\u7ECF\u662F\u8FD9\u4E2A\u9879\u76EE\u7684\u63A8\u9001\u76EE\u6807\u3002",
    err_token_required: "\u9700\u8981\u586B\u5199\u4EE4\u724C\u3002",
    err_invalid_token: "\u4EE4\u724C\u65E0\u6548\u3002",
    err_invalid_platform: "\u8BF7\u9009\u62E9 GitHub\u3001GitLab\u3001Gitea \u6216\u901A\u7528 Git\u3002",
    err_username_required: "\u901A\u7528 Git \u4E3B\u673A\u5FC5\u987B\u586B\u5199 HTTPS \u7528\u6237\u540D\u3002",
    err_no_targets: "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u63A8\u9001\u76EE\u6807\u3002",
    err_too_many_targets: "\u4E00\u6B21\u9009\u62E9\u7684\u63A8\u9001\u76EE\u6807\u8FC7\u591A\u3002",
    err_token_missing: "\u627E\u4E0D\u5230\u5DF2\u4FDD\u5B58\u7684\u4EE4\u724C\uFF0C\u8BF7\u66FF\u6362\u8BE5\u8D26\u53F7\u7684\u4EE4\u724C\u3002",
    err_account_mismatch: "\u8BE5\u4EE4\u724C\u5C5E\u4E8E\u53E6\u4E00\u4E2A\u8D26\u53F7\uFF0C\u8BF7\u628A\u5B83\u6DFB\u52A0\u4E3A\u5355\u72EC\u8D26\u53F7\u3002",
    err_account_not_found: "\u8BE5\u8D26\u53F7\u5DF2\u4E0D\u5B58\u5728\u3002",
    err_project_not_found: "\u8BE5\u9879\u76EE\u5DF2\u4E0D\u5728\u914D\u7F6E\u4E2D\u3002",
    err_target_not_found: "\u8BE5\u76EE\u6807\u5DF2\u4E0D\u5B58\u5728\u3002",
    err_invalid_name: "\u53EA\u80FD\u4F7F\u7528\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u70B9\u3001\u4E0B\u5212\u7EBF\u548C\u8FDE\u5B57\u7B26\uFF0C\u4E14\u4E0D\u80FD\u5E26 .git \u540E\u7F00\u3002",
    err_account_not_selected: "\u6B64\u4ED3\u5E93\u6240\u5C5E\u7684\u8D26\u53F7\u672A\u5728\u672C\u9879\u76EE\u4E2D\u52FE\u9009\u3002",
    err_credentials_unavailable: "DSH \u51ED\u636E\u670D\u52A1\u5F53\u524D\u4E0D\u53EF\u7528\u3002",
    err_credential_write_failed: "\u65E0\u6CD5\u628A\u4EE4\u724C\u4FDD\u5B58\u5230 DSH \u51ED\u636E\u3002",
    err_credential_read_failed: "\u65E0\u6CD5\u4ECE DSH \u51ED\u636E\u8BFB\u53D6\u4EE4\u724C\u3002",
    err_credential_delete_failed: "\u65E0\u6CD5\u4ECE DSH \u51ED\u636E\u5220\u9664\u4EE4\u724C\u3002",
    err_llm_unavailable: "\u6A21\u578B\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u8BF7\u68C0\u67E5\u6240\u9009\u6A21\u578B\u3002",
    err_unsupported: "\u8BE5\u8D26\u53F7\u4E0D\u652F\u6301\u6B64\u64CD\u4F5C\u3002",
    err_invalid_input: "\u6709\u5B57\u6BB5\u7F3A\u5931\u6216\u65E0\u6548\u3002",
    err_account_validation_failed: "Git \u4E3B\u673A\u62D2\u7EDD\u4E86\u8FD9\u4E2A\u8D26\u53F7\u6216\u4EE4\u724C\u3002",
    err_llm_timeout: "\u5224\u65AD\u6A21\u578B\u54CD\u5E94\u8D85\u65F6\uFF0C\u6CA1\u6709\u8FDB\u884C\u63D0\u4EA4\u3002",
    err_judge_timeout: "\u5224\u65AD\u6A21\u578B\u54CD\u5E94\u8D85\u65F6\uFF0C\u6CA1\u6709\u8FDB\u884C\u63D0\u4EA4\u3002"
  };
  var DICTS = { en, zh };

  // src/client/ui.ts
  var React = __require("react");
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useMemo = React.useMemo;
  var useRef = React.useRef;
  var useCallback = React.useCallback;
  function cx(...parts) {
    return parts.filter(Boolean).join(" ");
  }
  function hasKey(key) {
    return Object.prototype.hasOwnProperty.call(en, key);
  }
  function codeText(t, prefix, code, fallback = "") {
    if (code === void 0 || code === null || code === "") return fallback;
    const key = `${prefix}${String(code)}`;
    return hasKey(key) ? t(key) : fallback || String(code);
  }
  function blockText(t, code) {
    if (!code) return "";
    const blockKey = `block_${String(code)}`;
    if (hasKey(blockKey)) return t(blockKey);
    const errKey = `err_${String(code)}`;
    if (hasKey(errKey)) return t(errKey);
    return String(code);
  }
  function errorText(t, error) {
    if (!error) return t("err_unknown");
    const code = error.code ? String(error.code) : "unknown";
    const key = `err_${code}`;
    const friendly = hasKey(key) ? t(key) : "";
    const detail = error.message ? String(error.message) : "";
    if (friendly && detail && detail !== friendly) return `${friendly} (${code}: ${detail})`;
    return friendly || detail || String(code);
  }
  function normalizeError(error) {
    if (error && typeof error === "object") {
      return {
        code: typeof error.code === "string" && error.code ? error.code : "unknown",
        message: typeof error.message === "string" ? error.message : String(error)
      };
    }
    return { code: "unknown", message: String(error ?? "") };
  }
  function basename(path) {
    if (typeof path !== "string") return "";
    return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || path;
  }
  function shortHash(hash) {
    return typeof hash === "string" ? hash.slice(0, 8) : "";
  }
  function formatTime(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso);
    return date.toLocaleString();
  }
  var STATUS_TONES = {
    off: "muted",
    paused: "warn",
    observing: "success",
    judging: "info",
    committing: "info",
    pushing: "info",
    action_required: "error",
    not_git: "muted"
  };
  function statusLabel(t, status) {
    return codeText(t, "status_", status, String(status ?? ""));
  }
  function statusTone(status) {
    return STATUS_TONES[String(status)] || "muted";
  }
  var PLATFORMS = [
    { id: "github", labelKey: "platform_github" },
    { id: "gitlab", labelKey: "platform_gitlab" },
    { id: "gitea", labelKey: "platform_gitea" },
    { id: "generic", labelKey: "platform_generic" }
  ];
  function useAutoGit(callRemote, sessionId, projectId) {
    const [data, setData] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [busy, setBusy] = useState(null);
    const seq = useRef(0);
    const alive = useRef(true);
    const context = useMemo(() => {
      const value = {};
      if (sessionId) value.sessionId = sessionId;
      else if (projectId) value.projectId = projectId;
      return value;
    }, [sessionId, projectId]);
    const load = useCallback(async () => {
      const id = ++seq.current;
      try {
        const res = await callRemote("getState", { ...context });
        if (alive.current && id === seq.current) {
          setData(res);
          setLoadError(null);
        }
        return res;
      } catch (error) {
        if (alive.current && id === seq.current) setLoadError(normalizeError(error));
        return void 0;
      }
    }, [callRemote, context]);
    useEffect(() => {
      alive.current = true;
      void load();
      const timer = setInterval(() => {
        if (typeof document === "undefined" || document.visibilityState !== "hidden") void load();
      }, 3500);
      return () => {
        alive.current = false;
        clearInterval(timer);
      };
    }, [load]);
    const run = useCallback(async (method, payload = {}) => {
      const id = ++seq.current;
      setBusy(method);
      setActionError(null);
      try {
        const res = await callRemote(method, { ...context, ...payload });
        if (alive.current && res && typeof res === "object" && Array.isArray(res.projects) && "selected" in res) {
          setData(res);
        }
        return res;
      } catch (error) {
        if (alive.current) setActionError(normalizeError(error));
        return void 0;
      } finally {
        if (alive.current) setBusy(null);
      }
    }, [callRemote, context]);
    const dismissError = useCallback(() => {
      setActionError(null);
      setLoadError(null);
    }, []);
    return {
      data,
      error: actionError || loadError,
      busy,
      load,
      refresh: load,
      run,
      dismissError
    };
  }
  function Toggle(props) {
    const { checked, onChange, disabled, label } = props;
    return h(
      "button",
      {
        type: "button",
        role: "switch",
        "aria-checked": checked ? "true" : "false",
        "aria-label": label,
        disabled: Boolean(disabled),
        className: "ag-switch",
        onClick: () => {
          if (!disabled) onChange(!checked);
        }
      },
      h("span", { className: "ag-switch-knob" })
    );
  }
  function OnOffSwitch(props) {
    const { checked, onChange, disabled, label, onLabel, offLabel } = props;
    return h(
      "button",
      {
        type: "button",
        role: "switch",
        "aria-checked": checked ? "true" : "false",
        "aria-label": label,
        disabled: Boolean(disabled),
        className: "ag-onoff",
        onClick: () => {
          if (!disabled) onChange(!checked);
        }
      },
      h("span", { className: "ag-onoff-opt ag-onoff-off", "aria-hidden": "true" }, offLabel),
      h("span", { className: "ag-onoff-opt ag-onoff-on", "aria-hidden": "true" }, onLabel)
    );
  }
  function StatusPill(props) {
    const { status, t } = props;
    return h(
      "span",
      { className: "ag-pill", "data-tone": statusTone(status) },
      h("span", { className: "ag-pill-dot" }),
      statusLabel(t, status)
    );
  }
  function Card(props) {
    const { title, desc, actions, children, className } = props;
    return h(
      "section",
      { className: cx("ag-card", className) },
      title || desc || actions ? h(
        "div",
        { className: "ag-card-head" },
        h(
          "div",
          { className: "ag-card-copy" },
          title ? h("h3", { className: "ag-card-title" }, title) : null,
          desc ? h("p", { className: "ag-card-desc" }, desc) : null
        ),
        actions ? h("div", { className: "ag-card-actions" }, actions) : null
      ) : null,
      children
    );
  }
  function Banner(props) {
    const { kind, text, action, onAction, onDismiss, dismissLabel } = props;
    return h(
      "div",
      { className: "ag-banner", "data-kind": kind || "info", role: kind === "error" ? "alert" : "status" },
      h("div", { className: "ag-banner-main" }, text),
      action && onAction ? h("button", { type: "button", className: "ag-btn ag-btn-sm", onClick: onAction }, action) : null,
      onDismiss ? h("button", { type: "button", className: "ag-btn ag-btn-sm ag-btn-ghost", onClick: onDismiss, "aria-label": dismissLabel }, "\xD7") : null
    );
  }
  function Mark(props) {
    const size = props?.size || 26;
    return h(
      "svg",
      { viewBox: "0 0 28 28", width: size, height: size, "aria-hidden": "true", fill: "none" },
      h("rect", { x: 1.5, y: 1.5, width: 25, height: 25, rx: 8, fill: "var(--dsw-alias-bg-layer-2)", stroke: "var(--dsw-alias-border-l2)" }),
      h("path", { d: "M11 6v11.2a4.3 4.3 0 1 0 2 3.6V10.3h4.2a3.2 3.2 0 1 0-2.1-2.9", stroke: "var(--dsw-alias-brand-primary)", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" })
    );
  }
  function BranchIcon(props) {
    const size = props?.size || 14;
    return h(
      "svg",
      { viewBox: "0 0 16 16", width: size, height: size, "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" },
      h("circle", { cx: 4, cy: 3.5, r: 1.6 }),
      h("circle", { cx: 4, cy: 12.5, r: 1.6 }),
      h("circle", { cx: 12, cy: 5.5, r: 1.6 }),
      h("path", { d: "M4 5.1v5.8M12 7.1c0 2.4-3.5 2.4-6.5 3.2" })
    );
  }
  function GearIcon(props) {
    const size = props?.size || 14;
    return h(
      "svg",
      {
        viewBox: "0 0 24 24",
        width: size,
        height: size,
        "aria-hidden": "true",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      },
      h("circle", { cx: 12, cy: 12, r: 3 }),
      h("path", {
        d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.78.34h.04A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.04a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      })
    );
  }
  var STYLES = `
.ag-root{width:100%;max-width:1000px;margin:0 auto;padding:22px 24px 40px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55;font-family:inherit}
.ag-root *,.ag-quick *,.ag-popover *{box-sizing:border-box}
.ag-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.ag-title-wrap{display:flex;align-items:center;gap:12px;min-width:0}
.ag-title{margin:0;font-size:20px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.ag-subtitle{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.5}
.ag-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:6px 12px;font:inherit;font-size:12.5px;font-weight:550;line-height:1.4;cursor:pointer;white-space:nowrap;transition:border-color .12s,color .12s,background .12s}
.ag-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ag-btn:focus-visible,.ag-switch:focus-visible,.ag-tab:focus-visible,.ag-input:focus-visible,.ag-select:focus-visible,.ag-textarea:focus-visible,.ag-quick-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.ag-btn:disabled{opacity:.48;cursor:not-allowed}
.ag-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
.ag-btn-primary:hover:not(:disabled){filter:brightness(1.08);color:#fff}
.ag-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l2))}
.ag-btn-danger:hover:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.ag-btn-ghost{border-color:transparent;background:transparent;color:var(--dsw-alias-label-secondary)}
.ag-btn-sm{padding:4px 9px;font-size:12px;border-radius:7px}
.ag-icon-btn{border:0;background:transparent;padding:2px 5px;color:var(--dsw-alias-label-secondary);font:inherit;font-size:16px;line-height:1;cursor:pointer;border-radius:5px}
.ag-icon-btn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}
.ag-banner{display:flex;align-items:flex-start;gap:10px;padding:9px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.5}
.ag-banner[data-kind="error"]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l2))}
.ag-banner[data-kind="ok"]{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 32%,var(--dsw-alias-border-l2))}
.ag-banner-main{flex:1;min-width:0;overflow-wrap:anywhere}
.ag-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ag-project-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ag-project-select{min-width:220px;max-width:100%}
.ag-pill{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;line-height:1.5;white-space:nowrap;border:1px solid transparent}
.ag-pill[data-tone="success"]{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 24%,transparent)}
.ag-pill[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 25%,transparent)}
.ag-pill[data-tone="error"]{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,transparent)}
.ag-pill[data-tone="info"]{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent)}
.ag-pill[data-tone="muted"]{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.ag-pill-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:0 0 auto}
.ag-tabs{display:flex;align-items:center;gap:2px;overflow-x:auto;border-bottom:1px solid var(--dsw-alias-border-l2);padding:0 2px}
.ag-tab{appearance:none;background:transparent;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:8px 12px;font:inherit;font-size:13px;font-weight:550;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap}
.ag-tab:hover{color:var(--dsw-alias-label-primary)}
.ag-tab[aria-selected="true"]{color:var(--dsw-alias-brand-primary);border-bottom-color:var(--dsw-alias-brand-primary)}
.ag-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;padding:18px;min-width:0}
.ag-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
.ag-card-copy{min-width:0;flex:1}
.ag-card-title{margin:0;font-size:14px;font-weight:650;line-height:1.4}
.ag-card-desc{margin:3px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55}
.ag-card-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:0 0 auto}
.ag-stack{display:flex;flex-direction:column;gap:14px;min-width:0}
.ag-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ag-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ag-stat{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 11px;min-width:0}
.ag-stat-label{font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--dsw-alias-label-secondary)}
.ag-stat-value{margin-top:2px;font-size:12.5px;font-weight:600;overflow-wrap:anywhere;display:flex;align-items:center;gap:5px;min-width:0}
.ag-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;overflow-wrap:anywhere}
.ag-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:11px 0;border-top:1px solid var(--dsw-alias-border-l1)}
.ag-toggle-row:first-child{border-top:0;padding-top:0}
.ag-toggle-row:last-child{padding-bottom:0}
.ag-toggle-copy{min-width:0;flex:1}
.ag-label{font-size:13px;font-weight:600;line-height:1.4}
.ag-hint{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}
.ag-hint-block{margin:0 0 10px}
.ag-switch{appearance:none;flex:0 0 auto;width:40px;height:23px;padding:2.5px;border:0;border-radius:999px;background:var(--dsw-alias-border-l2);cursor:pointer;transition:background .15s ease}
.ag-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.ag-switch:disabled{opacity:.42;cursor:not-allowed}
.ag-switch-knob{display:block;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease}
.ag-switch[aria-checked="true"] .ag-switch-knob{transform:translateX(17px)}
.ag-onoff{appearance:none;display:inline-flex;align-items:center;gap:2px;flex:0 0 auto;height:28px;padding:2px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer}
.ag-onoff:disabled{opacity:.42;cursor:not-allowed}
.ag-onoff-opt{display:inline-flex;align-items:center;justify-content:center;height:22px;min-width:34px;padding:0 9px;border-radius:999px;font-weight:600;transition:background .15s ease,color .15s ease}
.ag-onoff[aria-checked="false"] .ag-onoff-off{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.ag-onoff[aria-checked="true"] .ag-onoff-on{background:var(--dsw-alias-state-success-primary,#16a34a);color:var(--dsw-alias-bg-base)}
.ag-callout{display:flex;align-items:flex-start;gap:8px;justify-content:space-between;flex-wrap:wrap;border-left:3px solid var(--dsw-alias-brand-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent);padding:9px 12px;margin-top:10px;font-size:12px;line-height:1.5}
.ag-callout-warn{border-left-color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,transparent)}
.ag-callout-danger{border-left-color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
.ag-callout-main{min-width:0;flex:1}
.ag-callout-title{font-size:12px;font-weight:650;margin:0 0 2px}
.ag-reason-list{margin:4px 0 0;padding-left:18px}
.ag-reason-list li{margin:1px 0}
.ag-divider{height:1px;background:var(--dsw-alias-border-l1);margin:14px 0}
.ag-empty{padding:14px 12px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55;text-align:center}
.ag-list{display:flex;flex-direction:column;gap:8px;min-width:0}
.ag-item{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-item-main{min-width:0;flex:1}
.ag-item-title{font-size:13px;font-weight:600;overflow-wrap:anywhere}
.ag-item-meta{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
.ag-item-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto}
.ag-form{display:flex;flex-direction:column;gap:12px}
.ag-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ag-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.ag-field-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.ag-input,.ag-select,.ag-textarea{width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:7px 10px;font:inherit;font-size:12.5px;line-height:1.5;min-width:0}
.ag-input::placeholder,.ag-textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.7}
.ag-textarea{resize:vertical;min-height:74px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}
.ag-inline-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-link{color:var(--dsw-alias-brand-primary);text-decoration:none;font-size:12px;font-weight:550}
.ag-link:hover{text-decoration:underline}
.ag-tag{display:inline-flex;align-items:center;padding:1px 7px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:600;white-space:nowrap}
.ag-target{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-target-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ag-target-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ag-target-title strong{font-size:13px;font-weight:600;overflow-wrap:anywhere}
.ag-target-meta{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
.ag-target-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.ag-inline-toggle{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.ag-target-note{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.ag-target-note-warn{color:var(--dsw-alias-state-warn-primary)}
.ag-account-pick{display:inline-flex;align-items:center;gap:7px;cursor:pointer;min-width:0}
.ag-account-pick input{accent-color:var(--dsw-alias-brand-primary);margin:0;flex:0 0 auto;cursor:pointer}
.ag-account-pick input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.ag-account-off .ag-account-pick strong{color:var(--dsw-alias-label-secondary)}
.ag-tag-off{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent)}
.ag-inline-error{font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
.ag-inline-ok{font-size:12px;line-height:1.5;color:var(--dsw-alias-state-success-primary)}
.ag-check-list{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow-y:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:5px;background:var(--dsw-alias-bg-base)}
.ag-check{display:flex;align-items:center;gap:9px;padding:6px 7px;border-radius:7px;cursor:pointer;font-size:12.5px}
.ag-check:hover{background:var(--dsw-alias-bg-layer-2)}
.ag-check input{accent-color:var(--dsw-alias-brand-primary);margin:0;flex:0 0 auto}
.ag-check-main{min-width:0;flex:1;overflow-wrap:anywhere}
.ag-check-sub{display:block;color:var(--dsw-alias-label-secondary);font-size:11.5px;overflow-wrap:anywhere}
.ag-check-tags{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-left:auto}
.ag-manual-targets{display:flex;flex-direction:column;gap:2px}
.ag-push-results{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.ag-push-result{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px}
.ag-push-result-main{min-width:0;flex:1;overflow-wrap:anywhere}
.ag-activity-item{padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-activity-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-activity-time{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:11.5px;white-space:nowrap}
.ag-history-branch{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.ag-activity-reason{margin-top:5px;font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.ag-activity-reason strong{color:var(--dsw-alias-label-primary);font-weight:600}
.ag-commit-line{display:flex;align-items:baseline;gap:8px;margin-top:6px;font-size:12.5px;overflow-wrap:anywhere}
.ag-commit-line code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.ag-details{margin-top:6px;font-size:12px}
.ag-details summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-weight:550}
.ag-details ul{margin:5px 0 0;padding-left:18px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;overflow-wrap:anywhere}
.ag-actions-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px}
.ag-danger-link{appearance:none;border:0;background:transparent;padding:0;color:var(--dsw-alias-state-error-primary);font:inherit;font-size:12px;cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.ag-center{display:flex;align-items:center;justify-content:center;gap:8px;padding:28px 12px;color:var(--dsw-alias-label-secondary);font-size:13px}
.ag-spinner{width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:ag-spin .8s linear infinite}
@keyframes ag-spin{to{transform:rotate(360deg)}}
@media (max-width:720px){.ag-root{padding:16px 13px 30px}.ag-grid-3,.ag-grid-2,.ag-form-grid{grid-template-columns:1fr}.ag-card{padding:14px}.ag-project-select{min-width:160px;flex:1}}

.ag-quick{display:inline-flex;align-items:center;gap:2px}
.ag-quick-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;height:28px;max-width:190px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap}
.ag-quick-btn:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-brand-primary)}
.ag-quick-name{font-weight:600;color:var(--dsw-alias-label-primary)}
.ag-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto;background:transparent;border:1.5px solid var(--dsw-alias-label-tertiary)}
.ag-dot[data-tone="muted"]{background:transparent;border-color:var(--dsw-alias-label-tertiary)}
.ag-dot[data-tone="success"]{background:var(--dsw-alias-state-success-primary,#22c55e);border-color:var(--dsw-alias-state-success-primary,#22c55e);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-success-primary,#22c55e) 18%,transparent)}
.ag-dot[data-tone="warn"]{background:var(--dsw-alias-state-warn-primary)}
.ag-dot[data-tone="error"]{background:var(--dsw-alias-state-error-primary)}
.ag-dot[data-tone="info"]{background:var(--dsw-alias-brand-primary)}
.ag-popover{position:fixed;z-index:9999;width:340px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow-y:auto;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 14px 40px rgba(0,0,0,.26);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.5;text-align:left}
.ag-pop-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ag-pop-title{margin:0;font-size:14px;font-weight:650}
.ag-pop-sub{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:11.5px;overflow-wrap:anywhere}
.ag-pop-section{display:flex;flex-direction:column;gap:0;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px}
.ag-pop-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0}
.ag-pop-reasons{margin:4px 0 0;padding-left:16px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.ag-pop-reason{display:flex;align-items:flex-start;gap:6px;margin:2px 0;font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.45}
.ag-pop-reason[data-kind="warning"]{color:var(--dsw-alias-state-warn-primary)}
.ag-pop-settings{appearance:none;display:flex;align-items:center;gap:7px;width:100%;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;font-weight:550;text-align:left;cursor:pointer}
.ag-pop-settings:hover{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.ag-pop-settings:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.ag-pop-settings svg{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.ag-pop-settings-chevron{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:16px;line-height:1}
.ag-pop-branch{border-top:1px solid var(--dsw-alias-border-l1);margin-top:3px;padding-top:9px}
.ag-branch-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;max-width:200px;height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:550;line-height:1;cursor:pointer;white-space:nowrap}
.ag-branch-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ag-branch-btn:focus-visible,.ag-branch-opt:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.ag-branch-btn:disabled{opacity:.5;cursor:not-allowed}
.ag-branch-btn svg{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.ag-branch-btn-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ag-branch-caret{margin-left:1px;font-size:10px;line-height:1;color:var(--dsw-alias-label-secondary)}
.ag-branch-menu{display:flex;flex-direction:column;gap:1px;max-height:168px;overflow-y:auto;margin:0 0 4px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base)}
.ag-branch-opt{appearance:none;display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.4;text-align:left;cursor:pointer}
.ag-branch-opt:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.ag-branch-opt:disabled{opacity:.5;cursor:not-allowed}
.ag-branch-opt[aria-checked="true"]{color:var(--dsw-alias-brand-primary);font-weight:600}
.ag-branch-opt-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ag-branch-check{flex:0 0 auto;font-size:12px}
.ag-modal-backdrop{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.46);backdrop-filter:blur(4px);overflow-y:auto;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5;font-family:inherit;text-align:left}
.ag-modal-backdrop-top{z-index:10010}
.ag-modal-backdrop *{box-sizing:border-box}
.ag-modal{position:relative;display:flex;flex-direction:column;width:min(520px,100%);max-height:calc(100vh - 48px);overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 22px 60px rgba(0,0,0,.35);font-size:13px;line-height:1.5;font-family:inherit;text-align:left}
.ag-modal-wide{width:min(620px,100%)}
.ag-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:18px 20px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.ag-modal-title{margin:0;font-size:17px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.ag-modal-desc{margin:5px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55}
.ag-modal-close{appearance:none;flex:0 0 auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:20px;line-height:1;cursor:pointer}
.ag-modal-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.ag-modal-body{padding:16px 20px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.ag-modal-body .ag-hint{margin-top:0}
.ag-quick-card,.ag-compact-settings .ag-card{padding:13px 14px;border-radius:12px}
.ag-quick-card .ag-card-head,.ag-compact-settings .ag-card-head{margin-bottom:9px}
.ag-compact-settings{gap:10px}
.ag-compact-settings .ag-stack{gap:10px}
.ag-compact-settings .ag-target{padding:9px 10px;gap:6px}
.ag-modal-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px}
.ag-modal .ag-banner{margin:0}
.ag-fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px;min-width:0}
.ag-fieldset legend{padding:0}
.ag-visibility-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ag-visibility-option{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);cursor:pointer;min-width:0;transition:border-color .12s,background .12s}
.ag-visibility-option:hover{border-color:var(--dsw-alias-brand-primary)}
.ag-visibility-option input{accent-color:var(--dsw-alias-brand-primary);margin:3px 0 0;flex:0 0 auto}
.ag-visibility-option strong{display:block;font-size:13px;font-weight:600}
.ag-visibility-hint{display:block;margin-top:1px;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.45}
.ag-visibility-option.ag-visibility-selected{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-base))}
.ag-account-pick-row{align-items:stretch;flex-wrap:nowrap}
.ag-account-pick-row .ag-select{flex:1;min-width:0}
.ag-setup-note{padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
@media (max-width:560px){.ag-modal-backdrop{padding:12px}.ag-modal{max-height:calc(100vh - 24px)}.ag-modal-head,.ag-modal-body{padding-left:14px;padding-right:14px}.ag-visibility-grid{grid-template-columns:1fr}.ag-account-pick-row{flex-wrap:wrap}.ag-account-pick-row .ag-select{flex-basis:100%}}
`;

  // src/client/setup.ts
  var ReactDOM = __require("react-dom");
  var SERVER_PLACEHOLDERS = {
    github: "serverUrlPlaceholderGitHub",
    gitlab: "serverUrlPlaceholderGitLab",
    gitea: "serverUrlPlaceholderGitea"
  };
  function validRepoName(value) {
    return /^[A-Za-z0-9._-]{1,80}$/.test(value) && !/\.git$/i.test(value) && !/^\.+$/.test(value);
  }
  function modelKeyFor(choice) {
    return choice ? `${String(choice.provider)}\0${String(choice.model)}` : "";
  }
  var BRANCH_SUGGESTIONS = ["dev", "main", "master"];
  function validBranchName(value) {
    if (!value || value.length > 200) return false;
    if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(value)) return false;
    if (value.includes("..") || value.includes("//") || value.endsWith("/") || value.endsWith(".") || value.endsWith(".lock")) return false;
    return value.split("/").every((part) => Boolean(part) && !part.startsWith(".") && !part.endsWith(".lock"));
  }
  function reasoningEffortsFor(choice) {
    return Array.isArray(choice?.reasoningEfforts) ? choice.reasoningEfforts.filter((effort) => effort && typeof effort.id === "string" && effort.id) : [];
  }
  function defaultEffortFor(choice) {
    const efforts = reasoningEffortsFor(choice);
    const preferred = typeof choice?.defaultReasoningEffort === "string" ? choice.defaultReasoningEffort : "";
    return efforts.some((effort) => effort.id === preferred) ? preferred : "";
  }
  function accountOptionLabel(account) {
    const label = String(account?.label || "").trim();
    const username = String(account?.username || "").trim();
    if (label && username && label.toLowerCase() !== username.toLowerCase()) return `${label} \xB7 ${username}`;
    return label || username || String(account?.platform || "Git");
  }
  function suggestRepoName(root) {
    let name = basename(root);
    try {
      name = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    } catch {
    }
    const cleaned = name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 80);
    return cleaned || "dsh-project";
  }
  function ModalShell(props) {
    const { t, title, desc, onClose, children, wide, top, escapeEnabled = true } = props;
    useEffect(() => {
      if (!escapeEnabled) return void 0;
      const onKeyDown = (event) => {
        if (event?.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [escapeEnabled, onClose]);
    const dialog = h(
      "div",
      {
        className: top ? "ag-modal-backdrop ag-modal-backdrop-top" : "ag-modal-backdrop",
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) onClose();
        }
      },
      h(
        "section",
        {
          className: `ag-modal${wide ? " ag-modal-wide" : ""}`,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": title
        },
        h(
          "div",
          { className: "ag-modal-head" },
          h(
            "div",
            { style: { minWidth: 0 } },
            h("h3", { className: "ag-modal-title" }, title),
            desc ? h("p", { className: "ag-modal-desc" }, desc) : null
          ),
          h(
            "button",
            {
              type: "button",
              className: "ag-modal-close",
              onClick: onClose,
              "aria-label": t("closeDialog")
            },
            "\xD7"
          )
        ),
        h("div", { className: "ag-modal-body" }, children)
      )
    );
    return typeof document !== "undefined" && ReactDOM?.createPortal ? ReactDOM.createPortal(dialog, document.body) : dialog;
  }
  function AddAccountDialog(props) {
    const { t, busy, run, error, dismissError, onClose, onAdded } = props;
    const [platform, setPlatform] = useState("github");
    const [label, setLabel] = useState("");
    const [serverUrl, setServerUrl] = useState("");
    const [username, setUsername] = useState("");
    const [token, setToken] = useState("");
    const generic = platform === "generic";
    const canSubmit = !busy && Boolean(token.trim()) && (!generic || Boolean(username.trim()));
    const close = () => {
      if (!busy) onClose();
    };
    const submit = async (event) => {
      event.preventDefault();
      if (!canSubmit) return;
      if (typeof dismissError === "function") dismissError();
      const res = await run("addAccount", {
        platform,
        label: label.trim(),
        serverUrl: serverUrl.trim(),
        username: username.trim(),
        token
      });
      if (!res) return;
      const accounts = Array.isArray(res.accounts) ? res.accounts : [];
      const added = accounts[accounts.length - 1];
      if (added?.id) onAdded(added.id);
    };
    return h(
      ModalShell,
      {
        t,
        title: t("addAccount"),
        desc: t("repoSetupAccountDesc"),
        onClose: close,
        top: true,
        escapeEnabled: !busy
      },
      error ? h(Banner, {
        kind: "error",
        text: errorText(t, error),
        onDismiss: dismissError,
        dismissLabel: t("dismiss")
      }) : null,
      h(
        "form",
        { className: "ag-form", onSubmit: submit },
        h(
          "div",
          { className: "ag-form-grid" },
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-onboard-account-platform" }, t("platform")),
            h(
              "select",
              {
                id: "ag-onboard-account-platform",
                className: "ag-select",
                value: platform,
                disabled: Boolean(busy),
                autoFocus: true,
                onChange: (event) => {
                  const next = event.target.value;
                  setPlatform(next);
                  setServerUrl("");
                  setUsername("");
                  if (typeof dismissError === "function") dismissError();
                }
              },
              PLATFORMS.map((item) => h("option", { key: item.id, value: item.id }, t(item.labelKey)))
            )
          ),
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-onboard-account-label" }, t("accountLabel")),
            h("input", {
              id: "ag-onboard-account-label",
              className: "ag-input",
              type: "text",
              autoComplete: "off",
              placeholder: t("accountLabel"),
              value: label,
              disabled: Boolean(busy),
              onChange: (event) => setLabel(event.target.value)
            })
          ),
          !generic ? h(
            "div",
            { className: "ag-field", style: { gridColumn: "1 / -1" } },
            h("label", { className: "ag-field-label", htmlFor: "ag-onboard-account-url" }, t("serverUrl")),
            h("input", {
              id: "ag-onboard-account-url",
              className: "ag-input",
              type: "url",
              autoComplete: "off",
              spellCheck: false,
              placeholder: codeText(t, "", SERVER_PLACEHOLDERS[platform] || "", "https://"),
              value: serverUrl,
              disabled: Boolean(busy),
              onChange: (event) => setServerUrl(event.target.value)
            }),
            h("p", { className: "ag-hint" }, t("serverUrlHint"))
          ) : null,
          h(
            "div",
            { className: "ag-field" },
            h(
              "label",
              { className: "ag-field-label", htmlFor: "ag-onboard-account-username" },
              generic ? t("username") : t("usernameOptional")
            ),
            h("input", {
              id: "ag-onboard-account-username",
              className: "ag-input",
              type: "text",
              autoComplete: "off",
              spellCheck: false,
              placeholder: generic ? t("username") : t("usernameOptional"),
              value: username,
              disabled: Boolean(busy),
              onChange: (event) => setUsername(event.target.value)
            })
          ),
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-onboard-account-token" }, t("token")),
            h("input", {
              id: "ag-onboard-account-token",
              className: "ag-input",
              type: "password",
              autoComplete: "off",
              spellCheck: false,
              placeholder: t("tokenPlaceholder"),
              value: token,
              disabled: Boolean(busy),
              onChange: (event) => {
                setToken(event.target.value);
                if (typeof dismissError === "function") dismissError();
              }
            })
          )
        ),
        h("p", { className: "ag-hint" }, codeText(t, "", `accountTokenHelp_${platform}`, "")),
        generic ? h("p", { className: "ag-hint" }, t("usernameHintGeneric")) : null,
        h("p", { className: "ag-hint" }, t("accountTokenHint")),
        h(
          "div",
          { className: "ag-modal-actions" },
          h("button", { type: "button", className: "ag-btn", disabled: Boolean(busy), onClick: close }, t("cancel")),
          h(
            "button",
            { type: "submit", className: "ag-btn ag-btn-primary", disabled: !canSubmit },
            busy ? t("addingAccount") : t("addAccountButton")
          )
        )
      )
    );
  }
  function RepositorySetupModal(props) {
    const {
      t,
      data,
      sessionId,
      root,
      run,
      refresh,
      error,
      dismissError,
      onClose,
      onProgress,
      onDone,
      busy: remoteBusy
    } = props;
    const accounts = Array.isArray(data?.accounts) ? data.accounts : [];
    const models = Array.isArray(data?.models) ? data.models : [];
    const [name, setName] = useState(() => suggestRepoName(root));
    const [visibility, setVisibility] = useState("private");
    const [accountId, setAccountId] = useState("");
    const [branch, setBranch] = useState("dev");
    const initialModelForEffort = models.find((choice) => choice && data?.model && choice.provider === data.model.provider && choice.model === data.model.model) || null;
    const [effort, setEffort] = useState(() => {
      const stored = typeof data?.model?.reasoningEffort === "string" ? data.model.reasoningEffort : "";
      const efforts2 = reasoningEffortsFor(initialModelForEffort);
      return stored && efforts2.some((item) => item.id === stored) ? stored : defaultEffortFor(initialModelForEffort);
    });
    const [modelChoice, setModelChoice] = useState(() => {
      const current = data?.model;
      const match = models.find((choice) => choice && current && choice.provider === current.provider && choice.model === current.model);
      return modelKeyFor(match);
    });
    const [addOpen, setAddOpen] = useState(false);
    const [working, setWorking] = useState(false);
    const [localSyncing, setLocalSyncing] = useState(true);
    const [localError, setLocalError] = useState(null);
    const [pending, setPending] = useState(null);
    const localRequested = useRef(false);
    const trimmedName = name.trim();
    const nameValid = validRepoName(trimmedName);
    const trimmedBranch = branch.trim();
    const branchValid = validBranchName(trimmedBranch);
    const busy = Boolean(working);
    const chosenModel = models.find((choice) => modelKeyFor(choice) === modelChoice) || null;
    const efforts = reasoningEffortsFor(chosenModel);
    const effortSupported = efforts.some((item) => item.id === effort);
    const selectedModelIndex = chosenModel ? models.findIndex((choice) => modelKeyFor(choice) === modelChoice) : -1;
    useEffect(() => {
      if (localRequested.current) return void 0;
      localRequested.current = true;
      let alive = true;
      void (async () => {
        try {
          if (typeof run === "function") await run("refreshLocalAccounts", { sessionId });
        } catch {
        } finally {
          if (alive) setLocalSyncing(false);
        }
      })();
      return () => {
        alive = false;
      };
    }, [run, sessionId]);
    useEffect(() => {
      if (accounts.length === 0) {
        if (accountId) setAccountId("");
      } else if (!accountId || !accounts.some((account) => account.id === accountId)) {
        setAccountId(accounts[0].id);
      }
    }, [accounts, accountId]);
    const clearError = () => {
      setLocalError(null);
      if (typeof dismissError === "function") dismissError();
    };
    const close = () => {
      if (busy) return;
      if (typeof dismissError === "function") dismissError();
      onClose();
    };
    const submit = async (event) => {
      event.preventDefault();
      if (busy) return;
      clearError();
      if (!sessionId) {
        setLocalError({ code: "no_session", message: "This chat does not have a live workspace to set up" });
        return;
      }
      if (!nameValid || !branchValid || !accountId) return;
      setWorking(true);
      const currentModel = data?.model;
      const desiredEffort = effortSupported ? effort : "";
      const currentEffort = typeof currentModel?.reasoningEffort === "string" ? currentModel.reasoningEffort : "";
      if (chosenModel && (!currentModel || currentModel.provider !== chosenModel.provider || currentModel.model !== chosenModel.model || currentEffort !== desiredEffort)) {
        const modeled = await run("setModel", {
          provider: chosenModel.provider,
          model: chosenModel.model,
          ...desiredEffort ? { reasoningEffort: desiredEffort } : {}
        });
        if (!modeled) {
          setWorking(false);
          return;
        }
      }
      const res = await run("setupRepository", {
        sessionId,
        name: trimmedName,
        visibility,
        accountId,
        branch: trimmedBranch
      });
      setWorking(false);
      if (!res) return;
      if (res.setup?.status === "synced") {
        if (typeof refresh === "function") await refresh();
        if (typeof onDone === "function") onDone(res);
        return;
      }
      const next = {
        projectId: res.selected?.projectId || res.setup?.projectId,
        targetId: res.setup?.targetId,
        error: res.setup?.error || {
          code: "setup_push_failed",
          message: "The repository is ready locally, but its first push did not finish"
        }
      };
      setPending(next);
      if (typeof onProgress === "function") onProgress(res);
    };
    const retryPush = async () => {
      if (busy || !pending?.projectId || !pending?.targetId) return;
      if (typeof dismissError === "function") dismissError();
      setLocalError(null);
      setWorking(true);
      const res = await run("pushNow", { projectId: pending.projectId, targetIds: [pending.targetId] });
      setWorking(false);
      if (!res) return;
      const result = Array.isArray(res.results) ? res.results[0] : null;
      if (result?.status === "synced") {
        if (typeof refresh === "function") await refresh();
        if (typeof onDone === "function") onDone(res);
        return;
      }
      setPending({
        ...pending,
        error: result?.error || { code: result?.status || "push_failed", message: "The first push is still not complete" }
      });
      if (typeof refresh === "function") await refresh();
    };
    const shownError = localError || error;
    if (pending) {
      return h(
        ModalShell,
        { t, title: t("repoSetupPartialTitle"), desc: t("repoSetupPartialDesc"), onClose: close, wide: true, escapeEnabled: !busy },
        shownError ? h(Banner, { kind: "error", text: errorText(t, shownError) }) : null,
        pending.error ? h(Banner, { kind: "error", text: errorText(t, pending.error) }) : null,
        h("p", { className: "ag-hint" }, t("repoSetupPartialHint")),
        h("p", { className: "ag-hint ag-mono" }, root || ""),
        h(
          "div",
          { className: "ag-modal-actions" },
          h("button", { type: "button", className: "ag-btn", disabled: busy, onClick: close }, t("close")),
          h(
            "button",
            { type: "button", className: "ag-btn ag-btn-primary", disabled: busy, onClick: retryPush },
            busy ? t("pushSending") : t("repoSetupRetryPush")
          )
        )
      );
    }
    return h(
      ModalShell,
      {
        t,
        title: t("repoSetupTitle"),
        desc: t("repoSetupDesc"),
        onClose: close,
        wide: true,
        escapeEnabled: !busy && !addOpen
      },
      shownError ? h(Banner, {
        kind: "error",
        text: errorText(t, shownError),
        onDismiss: clearError,
        dismissLabel: t("dismiss")
      }) : null,
      h(
        "form",
        { className: "ag-form ag-setup-form", onSubmit: submit },
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-onboard-repo-name" }, t("repoName")),
          h("input", {
            id: "ag-onboard-repo-name",
            className: "ag-input",
            type: "text",
            autoComplete: "off",
            spellCheck: false,
            autoFocus: true,
            maxLength: 80,
            value: name,
            disabled: busy,
            placeholder: t("repoName"),
            onChange: (event) => {
              setName(event.target.value);
              clearError();
            }
          }),
          h("p", { className: "ag-hint ag-mono" }, t("repoNamePreview").replace("{name}", trimmedName || t("repoName")))
        ),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-onboard-repo-branch" }, t("repoBranch")),
          h("input", {
            id: "ag-onboard-repo-branch",
            className: "ag-input",
            type: "text",
            list: "ag-onboard-branch-suggestions",
            autoComplete: "off",
            spellCheck: false,
            maxLength: 200,
            value: branch,
            disabled: busy,
            placeholder: t("repoBranchPlaceholder"),
            onChange: (event) => {
              setBranch(event.target.value);
              clearError();
            }
          }),
          h(
            "datalist",
            { id: "ag-onboard-branch-suggestions" },
            BRANCH_SUGGESTIONS.map((value) => h("option", { key: value, value }))
          ),
          h(
            "p",
            { className: branchValid ? "ag-hint" : "ag-inline-error" },
            branchValid ? t("repoBranchHint") : t("repoBranchInvalid")
          )
        ),
        h(
          "fieldset",
          { className: "ag-fieldset" },
          h("legend", { className: "ag-field-label" }, t("repoVisibility")),
          h(
            "div",
            { className: "ag-visibility-grid", role: "radiogroup", "aria-label": t("repoVisibility") },
            h(
              "label",
              { className: `ag-visibility-option${visibility === "private" ? " ag-visibility-selected" : ""}` },
              h("input", {
                type: "radio",
                name: "ag-onboard-visibility",
                value: "private",
                checked: visibility === "private",
                disabled: busy,
                onChange: () => {
                  setVisibility("private");
                  clearError();
                }
              }),
              h(
                "span",
                null,
                h("strong", null, t("repoPrivate"))
              )
            ),
            h(
              "label",
              { className: `ag-visibility-option${visibility === "public" ? " ag-visibility-selected" : ""}` },
              h("input", {
                type: "radio",
                name: "ag-onboard-visibility",
                value: "public",
                checked: visibility === "public",
                disabled: busy,
                onChange: () => {
                  setVisibility("public");
                  clearError();
                }
              }),
              h(
                "span",
                null,
                h("strong", null, t("repoPublic"))
              )
            )
          )
        ),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-onboard-repo-account" }, t("repoAccount")),
          h(
            "div",
            { className: "ag-inline-row ag-account-pick-row" },
            h(
              "select",
              {
                id: "ag-onboard-repo-account",
                className: "ag-select",
                value: accountId,
                disabled: busy || accounts.length === 0,
                "aria-label": t("repoAccount"),
                onChange: (event) => {
                  setAccountId(event.target.value);
                  clearError();
                }
              },
              accounts.length === 0 ? h("option", { value: "" }, localSyncing ? t("repoAccountsChecking") : t("repoNoAccounts")) : accounts.map(
                (account) => h(
                  "option",
                  { key: account.id, value: account.id },
                  accountOptionLabel(account)
                )
              )
            ),
            h(
              "button",
              {
                type: "button",
                className: "ag-btn",
                disabled: busy,
                onClick: () => {
                  if (typeof dismissError === "function") dismissError();
                  setLocalError(null);
                  setAddOpen(true);
                }
              },
              t("repoAddAccount")
            )
          )
        ),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-onboard-repo-model" }, t("repoModel")),
          h(
            "select",
            {
              id: "ag-onboard-repo-model",
              className: "ag-select",
              value: selectedModelIndex >= 0 ? String(selectedModelIndex) : "",
              disabled: busy || models.length === 0,
              onChange: (event) => {
                const index = Number(event.target.value);
                const next = Number.isInteger(index) ? models[index] : null;
                setModelChoice(modelKeyFor(next));
                setEffort(defaultEffortFor(next));
                clearError();
              }
            },
            selectedModelIndex < 0 ? h(
              "option",
              { value: "" },
              models.length === 0 ? t("repoNoModels") : t("repoModelPlaceholder")
            ) : null,
            models.map(
              (choice, index) => h(
                "option",
                { key: `${choice.provider}\0${choice.model}`, value: String(index) },
                `${choice.providerName || choice.provider} \u2014 ${choice.name || choice.model}${choice.name && choice.name !== choice.model ? ` (${choice.model})` : ""}`
              )
            )
          ),
          !chosenModel ? h("p", { className: "ag-hint" }, t("repoModelOffHint")) : null
        ),
        chosenModel && efforts.length > 0 ? h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-onboard-repo-effort" }, t("repoEffort")),
          h(
            "select",
            {
              id: "ag-onboard-repo-effort",
              className: "ag-select",
              value: effortSupported ? effort : "",
              disabled: busy,
              onChange: (event) => {
                setEffort(event.target.value);
                clearError();
              }
            },
            !effortSupported ? h("option", { value: "" }, t("modelEffortDefault")) : null,
            efforts.map(
              (item) => h("option", { key: item.id, value: item.id }, item.name || item.id)
            )
          ),
          h("p", { className: "ag-hint" }, t("repoEffortHint"))
        ) : null,
        h(
          "div",
          { className: "ag-modal-actions" },
          h("button", { type: "button", className: "ag-btn", disabled: busy, onClick: close }, t("cancel")),
          h(
            "button",
            {
              type: "submit",
              className: "ag-btn ag-btn-primary",
              disabled: busy || !nameValid || !branchValid || !accountId || !sessionId
            },
            busy ? t("repoSettingUp") : t("repoSetupSubmit")
          )
        )
      ),
      addOpen ? h(AddAccountDialog, {
        t,
        busy: Boolean(remoteBusy) || busy,
        run,
        error,
        dismissError,
        onClose: () => setAddOpen(false),
        onAdded: (id) => {
          setAccountId(id);
          setAddOpen(false);
          setLocalError(null);
        }
      }) : null
    );
  }

  // src/client/overview.ts
  var HIDDEN_WHEN_DISABLED = /* @__PURE__ */ new Set(["auto_commit_off", "model_missing", "model_unavailable"]);
  function visibleReasons(selected, project) {
    const reasons = Array.isArray(selected?.reasons) ? selected.reasons : [];
    if (project?.enabled) return reasons;
    return reasons.filter((code) => !HIDDEN_WHEN_DISABLED.has(code));
  }
  function OverviewSection(props) {
    const { data, selected, project, t, busy, run, refresh, error, dismissError, setNotice, setProjectId } = props;
    const [confirmForget, setConfirmForget] = useState(false);
    const [setupOpen, setSetupOpen] = useState(false);
    const projectId = project?.id || "";
    const working = Boolean(busy);
    useEffect(() => {
      setConfirmForget(false);
    }, [projectId]);
    const setupDialog = setupOpen && selected ? h(RepositorySetupModal, {
      t,
      data,
      sessionId: selected.sessionId,
      root: selected.root || "",
      run,
      refresh,
      error,
      dismissError,
      busy,
      onClose: () => setSetupOpen(false),
      onProgress: (res) => {
        setSetupOpen(true);
        if (res?.selected?.projectId) setProjectId(res.selected.projectId);
      },
      onDone: (res) => {
        setSetupOpen(false);
        if (res?.selected?.projectId) setProjectId(res.selected.projectId);
        setNotice({
          kind: "ok",
          text: t(res?.setup?.autoCommitReady === false ? "repoSetupDoneNoModel" : "repoSetupDone")
        });
      }
    }) : null;
    if (!data.projects?.length && !selected) {
      return h(
        Card,
        { title: t("noProjectsTitle") },
        h("p", { className: "ag-hint" }, t("noProjectsBody")),
        h("p", { className: "ag-hint" }, t("openProjectHint"))
      );
    }
    if (!selected) {
      return h(
        Card,
        { title: t("chooseProjectTitle") },
        h("p", { className: "ag-hint" }, t("chooseProjectBody"))
      );
    }
    if (selected.forgotten) {
      const adopt = async () => {
        const res = await run("adoptProject", { sessionId: selected.sessionId });
        if (res) {
          setProjectId(res.selected?.projectId || null);
          setNotice({ kind: "ok", text: t("projectAdopted") });
        }
      };
      return h(
        Card,
        { title: t("forgottenTitle") },
        h("p", { className: "ag-hint" }, t("forgottenBody")),
        h("p", { className: "ag-hint ag-mono" }, selected.root || ""),
        h(
          "div",
          { className: "ag-row" },
          h("button", { type: "button", className: "ag-btn ag-btn-primary", disabled: working, onClick: adopt }, t("adoptProject"))
        )
      );
    }
    if (!selected.inGit) {
      return h(
        "div",
        null,
        h(
          Card,
          { title: t("notGitTitle") },
          h("p", { className: "ag-hint" }, t("notGitBody")),
          h("p", { className: "ag-hint ag-mono" }, selected.root || ""),
          h(
            "div",
            { className: "ag-row", style: { marginTop: "12px" } },
            h(
              "button",
              {
                type: "button",
                className: "ag-btn ag-btn-primary",
                disabled: Boolean(busy),
                onClick: () => {
                  if (typeof dismissError === "function") dismissError();
                  setSetupOpen(true);
                }
              },
              t("repoSetupOpen")
            )
          )
        ),
        setupDialog
      );
    }
    if (!project) {
      return h(
        Card,
        { title: t("chooseProjectTitle") },
        h("p", { className: "ag-hint" }, t("chooseProjectBody"))
      );
    }
    const reasons = visibleReasons(selected, project);
    const warnings = Array.isArray(selected.warnings) ? selected.warnings : [];
    const bindingNeeded = Boolean(project.activeBranch && selected.currentBranch !== project.activeBranch);
    const modelReady = Boolean(data.modelConfigured && data.modelAvailable);
    const canTurnCommitOn = project.enabled && modelReady && !working;
    const toggleProject = async (next) => {
      const res = await run("toggleProject", { projectId: project.id, enabled: next });
      if (res && next && res.selected?.projectId === project.id) {
        setNotice(null);
      }
    };
    const bindCurrent = async () => {
      const res = await run("bindCurrentBranch", { projectId: project.id });
      if (res) setNotice(null);
    };
    const setOption = async (patch) => {
      const res = await run("setProjectOptions", { projectId: project.id, ...patch });
      if (res) setNotice(null);
    };
    const forget = async () => {
      const res = await run("removeProject", { projectId: project.id });
      if (res) {
        setConfirmForget(false);
        setProjectId(null);
        setNotice({ kind: "ok", text: t("projectRemoved") });
      }
    };
    const masterRow = h(
      Card,
      null,
      h(
        "div",
        { className: "ag-toggle-row" },
        h(
          "div",
          { className: "ag-toggle-copy" },
          h("div", { className: "ag-label" }, t("master")),
          h("p", { className: "ag-hint" }, t("masterHint")),
          !data.masterEnabled ? h("p", { className: "ag-hint" }, t("masterOff")) : null
        ),
        h(Toggle, {
          checked: Boolean(data.masterEnabled),
          disabled: working,
          label: t("master"),
          onChange: async (next) => {
            const res = await run("setMaster", { enabled: next });
            if (res) setNotice(null);
          }
        })
      )
    );
    const projectCard = h(
      Card,
      {
        title: t("projectControl"),
        actions: h(StatusPill, { status: selected.status, t })
      },
      h(
        "div",
        { className: "ag-grid-3" },
        h(
          "div",
          { className: "ag-stat" },
          h("div", { className: "ag-stat-label" }, t("trackedBranch")),
          h("div", { className: "ag-stat-value" }, h("code", { className: "ag-mono" }, project.activeBranch || t("notOnBranch")))
        ),
        h(
          "div",
          { className: "ag-stat" },
          h("div", { className: "ag-stat-label" }, t("currentBranch")),
          h("div", { className: "ag-stat-value" }, selected.currentBranch || (selected.detached ? t("detachedLabel") : "\u2014"))
        ),
        h(
          "div",
          { className: "ag-stat" },
          h("div", { className: "ag-stat-label" }, t("headCommit")),
          h("div", { className: "ag-stat-value" }, selected.head ? h("code", { className: "ag-mono" }, shortHash(selected.head)) : t("noHeadYet"))
        )
      ),
      h(
        "div",
        { className: "ag-callout ag-callout-info" },
        h("div", { className: "ag-callout-main" }, t("oneBranchHint"))
      ),
      bindingNeeded ? h(
        "div",
        { className: "ag-callout ag-callout-warn" },
        h(
          "div",
          { className: "ag-callout-main" },
          selected.bindBlock ? `${t("bindBlocked")}${blockText(t, selected.bindBlock)}` : codeText(t, "reason_", "branch_mismatch", t("oneBranchHint"))
        ),
        selected.canBind && !working ? h("button", { type: "button", className: "ag-btn ag-btn-sm ag-btn-primary", onClick: bindCurrent }, t("bindBranch")) : null
      ) : null,
      h(
        "div",
        { className: "ag-toggle-row", style: { marginTop: "12px" } },
        h(
          "div",
          { className: "ag-toggle-copy" },
          h("div", { className: "ag-label" }, project.enabled ? t("disableProject") : t("enableProject")),
          !project.enabled && selected.enableBlock && !selected.canEnable ? h("p", { className: "ag-hint" }, `${t("enableBlocked")}${blockText(t, selected.enableBlock)}`) : h("p", { className: "ag-hint" }, t("oneBranchHint"))
        ),
        h(Toggle, {
          checked: Boolean(project.enabled),
          disabled: working || !project.enabled && !selected.canEnable,
          label: project.enabled ? t("disableProject") : t("enableProject"),
          onChange: toggleProject
        })
      ),
      reasons.length > 0 ? h(
        "div",
        { className: "ag-callout ag-callout-warn" },
        h(
          "div",
          { className: "ag-callout-main" },
          h("div", { className: "ag-callout-title" }, t("needsAttention")),
          h(
            "ul",
            { className: "ag-reason-list" },
            reasons.map((code) => h("li", { key: code }, codeText(t, "reason_", code, code)))
          )
        )
      ) : null,
      warnings.length > 0 ? h(
        "div",
        { className: "ag-callout" },
        h(
          "div",
          { className: "ag-callout-main" },
          h("div", { className: "ag-callout-title" }, t("warnings")),
          h(
            "ul",
            { className: "ag-reason-list" },
            warnings.map((code) => h("li", { key: code }, codeText(t, "warning_", code, code)))
          )
        )
      ) : null
    );
    const optionsCard = h(
      Card,
      { title: project.label || t("projectControl") },
      !project.enabled ? h("p", { className: "ag-hint ag-hint-block" }, t("projectDisabled")) : null,
      h(
        "div",
        { className: "ag-toggle-row" },
        h(
          "div",
          { className: "ag-toggle-copy" },
          h("div", { className: "ag-label" }, t("autoCommit")),
          h(
            "p",
            { className: "ag-hint" },
            project.enabled && !modelReady ? t("autoCommitNeedsModel") : t("autoCommitHint")
          )
        ),
        h(Toggle, {
          checked: Boolean(project.autoCommit),
          disabled: !project.enabled || working || !project.autoCommit && !canTurnCommitOn,
          label: t("autoCommit"),
          onChange: (next) => setOption({ autoCommit: next })
        })
      ),
      h(
        "div",
        { className: "ag-toggle-row" },
        h(
          "div",
          { className: "ag-toggle-copy" },
          h("div", { className: "ag-label" }, t("autoPush")),
          h("p", { className: "ag-hint" }, t("autoPushHint"))
        ),
        h(Toggle, {
          checked: Boolean(project.autoPush),
          disabled: !project.enabled || working,
          label: t("autoPush"),
          onChange: (next) => setOption({ autoPush: next })
        })
      )
    );
    const dangerCard = h(
      Card,
      null,
      confirmForget ? h(
        "div",
        { className: "ag-inline-row", style: { justifyContent: "space-between" } },
        h("span", { className: "ag-hint" }, t("removeProjectConfirm")),
        h(
          "div",
          { className: "ag-inline-row" },
          h("button", { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => setConfirmForget(false) }, t("cancel")),
          h("button", { type: "button", className: "ag-btn ag-btn-sm ag-btn-danger", disabled: working, onClick: forget }, t("confirm"))
        )
      ) : h(
        "div",
        { className: "ag-inline-row", style: { justifyContent: "flex-end" } },
        h("button", { type: "button", className: "ag-link ag-danger-link", disabled: working, onClick: () => setConfirmForget(true) }, t("removeProject"))
      )
    );
    return h("div", { className: "ag-stack" }, masterRow, projectCard, optionsCard, dangerCard, setupDialog);
  }
  function ModelSection(props) {
    const { data, selected, project, t, busy, run, refresh, setNotice, compact } = props;
    const [fetchingModels, setFetchingModels] = useState(false);
    const working = Boolean(busy);
    const selectedIndex = data.models.findIndex(
      (choice) => data.model && choice.provider === data.model.provider && choice.model === data.model.model
    );
    const value = selectedIndex >= 0 ? String(selectedIndex) : "";
    const selectedChoice = selectedIndex >= 0 ? data.models[selectedIndex] : null;
    const efforts = Array.isArray(selectedChoice?.reasoningEfforts) ? selectedChoice.reasoningEfforts.filter((item) => item && typeof item.id === "string" && item.id) : [];
    const currentEffort = typeof data.model?.reasoningEffort === "string" ? data.model.reasoningEffort : "";
    const effortValue = efforts.some((item) => item.id === currentEffort) ? currentEffort : "";
    const saveModel = async (choice, reasoningEffort, autoEnable) => {
      const res = await run("setModel", {
        provider: choice.provider,
        model: choice.model,
        ...reasoningEffort ? { reasoningEffort } : {}
      });
      if (!res) return false;
      if (autoEnable) {
        const targetProject = res.selected?.projectId ? res.projects.find((item) => item.id === res.selected.projectId) : null;
        if (targetProject && targetProject.enabled && !targetProject.autoCommit && res.modelAvailable) {
          const enabled = await run("setProjectOptions", { projectId: targetProject.id, autoCommit: true });
          if (enabled) {
            setNotice({ kind: "ok", text: t("modelAutoCommitOn") });
            return true;
          }
        }
      }
      setNotice({ kind: "ok", text: t("modelSaved") });
      return true;
    };
    const pick = async (event) => {
      const index = Number(event.target.value);
      if (!Number.isInteger(index) || !data.models[index]) return;
      const choice = data.models[index];
      const preferred = typeof choice.defaultReasoningEffort === "string" ? choice.defaultReasoningEffort : "";
      const modelEfforts = Array.isArray(choice.reasoningEfforts) ? choice.reasoningEfforts : [];
      const nextEffort = modelEfforts.some((item) => item.id === preferred) ? preferred : "";
      await saveModel(choice, nextEffort, true);
    };
    const pickEffort = async (event) => {
      if (!selectedChoice || !data.model) return;
      const next = typeof event.target.value === "string" ? event.target.value : "";
      if (next && !efforts.some((item) => item.id === next)) return;
      await saveModel(data.model, next, false);
    };
    const fetchModels = async () => {
      if (working || fetchingModels || typeof refresh !== "function") return;
      setFetchingModels(true);
      try {
        await refresh();
      } finally {
        setFetchingModels(false);
      }
    };
    return h(
      Card,
      {
        title: t("modelTitle"),
        desc: t("modelDescription"),
        className: compact ? "ag-quick-card" : void 0,
        actions: h(
          "button",
          {
            type: "button",
            className: "ag-btn ag-btn-sm",
            disabled: working || fetchingModels,
            title: t("modelFetchHint"),
            "aria-label": t("modelFetchAria"),
            onClick: () => void fetchModels()
          },
          fetchingModels ? t("fetching") : t("fetch")
        )
      },
      data.modelConfigured && data.modelAvailable ? null : h(Banner, {
        kind: "info",
        text: !data.modelConfigured ? t("modelMissingNotice") : t("modelUnavailableNotice")
      }),
      h("div", { className: "ag-divider" }),
      h(
        "div",
        { className: "ag-field" },
        h("label", { className: "ag-field-label", htmlFor: "ag-model-select" }, t("modelSelectLabel")),
        h(
          "select",
          {
            id: "ag-model-select",
            className: "ag-select",
            value,
            disabled: working || data.models.length === 0,
            onChange: pick
          },
          h("option", { value: "" }, data.models.length === 0 ? t("modelNoModelsTitle") : t("modelPlaceholder")),
          data.models.map(
            (choice, index) => h(
              "option",
              { key: `${choice.provider}\0${choice.model}`, value: String(index) },
              `${choice.providerName} \u2014 ${choice.name}${choice.name !== choice.model ? ` (${choice.model})` : ""}`
            )
          )
        ),
        h(
          "p",
          { className: "ag-hint" },
          data.model ? `${t("modelCurrent")}${data.model.provider} / ${data.model.model}${currentEffort ? ` \xB7 ${currentEffort}` : ""}${data.modelConfigured && !data.modelAvailable ? " \u2014 " + t("modelUnavailableNotice") : ""}` : t("modelCurrentNone")
        ),
        selectedChoice && efforts.length > 0 ? h(
          "div",
          { className: "ag-field", style: { marginTop: "10px" } },
          h("label", { className: "ag-field-label", htmlFor: "ag-model-effort-select" }, t("modelEffortLabel")),
          h(
            "select",
            {
              id: "ag-model-effort-select",
              className: "ag-select",
              value: effortValue,
              disabled: working,
              onChange: pickEffort
            },
            h("option", { value: "" }, t("modelEffortDefault")),
            efforts.map((item) => h("option", { key: item.id, value: item.id }, item.name || item.id))
          ),
          h("p", { className: "ag-hint" }, t("modelEffortHint"))
        ) : null
      ),
      data.models.length === 0 ? h(
        "div",
        { className: "ag-empty", style: { marginTop: "12px", textAlign: "left" } },
        h("div", { style: { fontWeight: 600, marginBottom: "3px" } }, t("modelNoModelsTitle")),
        h("div", {}, t("modelNoModelsBody"))
      ) : null,
      h("div", { className: "ag-callout ag-callout-info" }, h("div", { className: "ag-callout-main" }, t("modelPrivNote")))
    );
  }
  function PushResultView(props) {
    const { result, t } = props;
    const tone = result.status === "synced" ? "success" : result.status === "failed" || result.status === "not_ready" ? "error" : "warn";
    const label = codeText(t, "pushResult_", result.status, result.status);
    return h(
      "div",
      { className: "ag-push-result" },
      h(
        "div",
        { className: "ag-push-result-main" },
        h("strong", null, result.label || result.targetId || ""),
        result.error ? h("div", { className: "ag-inline-error" }, errorText(t, result.error)) : null
      ),
      h("span", { className: "ag-pill", "data-tone": tone }, label)
    );
  }
  function ActivityItem(props) {
    const { record, t } = props;
    const files = Array.isArray(record.files) ? record.files : [];
    const pushes = Array.isArray(record.pushes) ? record.pushes : [];
    return h(
      "div",
      { className: "ag-activity-item" },
      h(
        "div",
        { className: "ag-activity-head" },
        h("span", { className: "ag-pill", "data-tone": statusTone(record.status) }, codeText(t, "activityStatus_", record.status, record.status)),
        record.branch ? h("span", { className: "ag-history-branch" }, record.branch) : null,
        record.model ? h("span", { className: "ag-tag" }, `${record.model.provider}/${record.model.model}${record.model.reasoningEffort ? ` \xB7 ${record.model.reasoningEffort}` : ""}`) : null,
        h("span", { className: "ag-activity-time" }, formatTime(record.completedAt || record.startedAt))
      ),
      record.skip ? h("div", { className: "ag-activity-reason" }, h("strong", null, codeText(t, "skip_", record.skip, record.skip)), record.reason ? ` \u2014 ${record.reason}` : "") : record.reason ? h("div", { className: "ag-activity-reason" }, record.reason) : null,
      record.commit ? h(
        "div",
        { className: "ag-commit-line" },
        h("code", null, shortHash(record.commit)),
        record.message ? h("span", null, record.message) : null
      ) : record.message && record.status === "commit_failed" ? h("div", { className: "ag-commit-line" }, h("span", null, record.message)) : null,
      files.length > 0 ? h(
        "details",
        { className: "ag-details" },
        h("summary", null, `${t("filesChanged")} (${files.length})`),
        h("ul", null, files.map((file, index) => h("li", { key: `${file}-${index}` }, file)))
      ) : null,
      pushes.length > 0 ? h(
        "div",
        { className: "ag-push-results" },
        h("div", { className: "ag-hint", style: { fontWeight: 600 } }, t("pushOutcomes")),
        pushes.map((result, index) => h(PushResultView, { key: `${result.targetId || "push"}-${index}`, result, t }))
      ) : null
    );
  }
  function ActivitySection(props) {
    const { data, selected, t, busy, run, refresh } = props;
    const projectId = selected?.projectId || "";
    const [extra, setExtra] = useState([]);
    const [errorNote, setErrorNote] = useState("");
    const working = Boolean(busy);
    useEffect(() => {
      setExtra([]);
      setErrorNote("");
    }, [projectId]);
    const records = useMemo(() => {
      const base = Array.isArray(data.history) ? data.history : [];
      const seen = new Set(base.map((record) => record.id));
      return [...base, ...extra.filter((record) => !seen.has(record.id))];
    }, [data.history, extra]);
    if (!projectId) {
      return h(Card, { title: t("activityTitle"), desc: t("activityDesc") }, h("div", { className: "ag-empty" }, t("chooseProjectTitle")));
    }
    const loadMore = async () => {
      setErrorNote("");
      const res = await run("history", { projectId, limit: 100, offset: records.length });
      if (res) {
        setExtra((previous) => {
          const seen = new Set(previous.map((record) => record.id));
          const add = (Array.isArray(res.items) ? res.items : []).filter((record) => !seen.has(record.id));
          return [...previous, ...add];
        });
      } else {
        setErrorNote(t("err_unknown"));
      }
    };
    return h(
      Card,
      {
        title: t("activityTitle"),
        desc: t("activityDesc"),
        actions: h("button", { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => {
          void refresh();
        } }, t("refresh"))
      },
      records.length === 0 ? h("div", { className: "ag-empty" }, t("activityEmpty")) : h(
        "div",
        { className: "ag-list" },
        records.map((record, index) => h(ActivityItem, { key: record.id || index, record, t }))
      ),
      errorNote ? h("div", { className: "ag-inline-error", style: { marginTop: "8px" } }, errorNote) : null,
      data.historyTotal > records.length ? h(
        "div",
        { className: "ag-actions-row" },
        h("button", { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: loadMore }, working ? t("refreshing") : t("loadMore"))
      ) : null
    );
  }

  // src/client/targets.ts
  var SERVER_PLACEHOLDERS2 = {
    github: "serverUrlPlaceholderGitHub",
    gitlab: "serverUrlPlaceholderGitLab",
    gitea: "serverUrlPlaceholderGitea"
  };
  var CREATE_HINTS = {
    github: "createHintGitHub",
    gitlab: "createHintGitLab",
    gitea: "createHintGitea"
  };
  function VisibilityPicker(props) {
    const { id, value, onChange, t, disabled } = props;
    return h(
      "fieldset",
      { className: "ag-fieldset" },
      h("legend", { className: "ag-field-label" }, t("repoVisibility")),
      h(
        "div",
        { className: "ag-visibility-grid", role: "radiogroup", "aria-label": t("repoVisibility") },
        ...["private", "public"].map(
          (option) => h(
            "label",
            { key: option, className: `ag-visibility-option${value === option ? " ag-visibility-selected" : ""}` },
            h("input", {
              type: "radio",
              name: `ag-${id}-visibility`,
              value: option,
              checked: value === option,
              disabled,
              onChange: () => onChange(option)
            }),
            h("span", null, h("strong", null, t(option === "private" ? "repoPrivate" : "repoPublic")))
          )
        )
      )
    );
  }
  function PushResultRow(props) {
    const { result, t } = props;
    const tone = result.status === "synced" ? "success" : result.status === "failed" || result.status === "not_ready" ? "error" : "warn";
    return h(
      "div",
      { className: "ag-push-result" },
      h(
        "div",
        { className: "ag-push-result-main" },
        h("strong", null, result.label || result.targetId || ""),
        result.error ? h("div", { className: "ag-inline-error" }, errorText(t, result.error)) : null
      ),
      h("span", { className: "ag-pill", "data-tone": tone }, codeText(t, "pushResult_", result.status, String(result.status || "")))
    );
  }
  function TargetsSection(props) {
    const { data, selected, project, t, busy, run, refresh, setNotice } = props;
    const compact = Boolean(props.compact);
    const working = busy;
    const accounts = Array.isArray(data.accounts) ? data.accounts : [];
    const projectId = project?.id || "";
    const selectedAccountIds = Array.isArray(project?.accountIds) ? project.accountIds : accounts.map((account) => account.id);
    const selectedAccountKey = selectedAccountIds.join("\0");
    const selectedAccounts = accounts.filter((account) => selectedAccountIds.includes(account.id));
    const [showAccountForm, setShowAccountForm] = useState(!compact);
    const [showTargetForm, setShowTargetForm] = useState(!compact);
    const [platform, setPlatform] = useState("github");
    const [label, setLabel] = useState("");
    const [serverUrl, setServerUrl] = useState("");
    const [username, setUsername] = useState("");
    const [token, setToken] = useState("");
    const [tokenEditId, setTokenEditId] = useState(null);
    const [newToken, setNewToken] = useState("");
    const [deleteAccountId, setDeleteAccountId] = useState(null);
    const [targetAccountId, setTargetAccountId] = useState("");
    const [repos, setRepos] = useState([]);
    const [reposLoaded, setReposLoaded] = useState(false);
    const [repoFilter, setRepoFilter] = useState("");
    const [picked, setPicked] = useState([]);
    const [genericText, setGenericText] = useState("");
    const [createName, setCreateName] = useState("");
    const [createVisibility, setCreateVisibility] = useState("private");
    const [connectAccountId, setConnectAccountId] = useState(null);
    const [connectRepos, setConnectRepos] = useState([]);
    const [connectReposLoaded, setConnectReposLoaded] = useState(false);
    const [connectFilter, setConnectFilter] = useState("");
    const [connectGenericText, setConnectGenericText] = useState("");
    const [connectCreateName, setConnectCreateName] = useState("");
    const [connectVisibility, setConnectVisibility] = useState("private");
    const [confirmTargetId, setConfirmTargetId] = useState(null);
    const [selectedTargets, setSelectedTargets] = useState([]);
    const [pushResults, setPushResults] = useState([]);
    const targetAccount = selectedAccounts.find((account) => account.id === targetAccountId);
    const generic = targetAccount?.platform === "generic";
    const connectAccount = accounts.find((account) => account.id === connectAccountId);
    useEffect(() => {
      if (!selectedAccounts.some((account) => account.id === targetAccountId)) {
        setTargetAccountId(selectedAccounts[0]?.id || "");
      }
    }, [accounts, selectedAccountKey, targetAccountId]);
    useEffect(() => {
      setRepos([]);
      setReposLoaded(false);
      setRepoFilter("");
      setPicked([]);
      setGenericText("");
    }, [targetAccountId]);
    useEffect(() => {
      if (tokenEditId && !accounts.some((account) => account.id === tokenEditId)) {
        setTokenEditId(null);
        setNewToken("");
      }
      if (deleteAccountId && !accounts.some((account) => account.id === deleteAccountId)) {
        setDeleteAccountId(null);
      }
    }, [accounts, tokenEditId, deleteAccountId]);
    useEffect(() => {
      setCreateName(basename(selected?.root));
    }, [selected?.projectId, selected?.root]);
    useEffect(() => {
      setSelectedTargets([]);
      setPushResults([]);
      setConfirmTargetId(null);
      setConnectAccountId(null);
    }, [projectId]);
    useEffect(() => {
      if (connectAccountId && !accounts.some((account) => account.id === connectAccountId)) {
        setConnectAccountId(null);
      }
    }, [accounts, connectAccountId]);
    useEffect(() => {
      setConnectRepos([]);
      setConnectReposLoaded(false);
      setConnectFilter("");
      setConnectGenericText("");
      setConnectCreateName(basename(selected?.root));
      setConnectVisibility("private");
    }, [connectAccountId]);
    if (!project) {
      return h(
        "div",
        { className: "ag-stack" },
        h(
          Card,
          { title: t("chooseProjectTitle") },
          h("p", { className: "ag-hint" }, t("chooseProjectBody"))
        )
      );
    }
    const addAccount = async (event) => {
      event.preventDefault();
      if (working) return;
      const res = await run("addAccount", {
        platform,
        label: label.trim(),
        serverUrl: serverUrl.trim(),
        username: username.trim(),
        token
      });
      if (res) {
        setToken("");
        setLabel("");
        setUsername("");
        setServerUrl("");
        if (compact) setShowAccountForm(false);
        setNotice({ kind: "ok", text: t("accountAdded") });
      }
    };
    const saveToken = async (event, accountId) => {
      event.preventDefault();
      if (working || !newToken.trim()) return;
      const res = await run("updateAccountToken", { accountId, token: newToken });
      if (res) {
        setTokenEditId(null);
        setNewToken("");
        setNotice({ kind: "ok", text: t("tokenUpdated") });
      }
    };
    const removeAccount = async (accountId) => {
      if (working) return;
      const res = await run("deleteAccount", { accountId });
      if (res) {
        setDeleteAccountId(null);
        setNotice({ kind: "ok", text: t("accountDeleted") });
      }
    };
    const toggleAccountSelected = async (accountId, next) => {
      if (working) return;
      if (next) {
        setTokenEditId(null);
        setDeleteAccountId(null);
        setConnectAccountId(accountId);
        return;
      }
      if (connectAccountId === accountId) setConnectAccountId(null);
      const chosen = new Set(selectedAccountIds);
      chosen.delete(accountId);
      const accountIds = accounts.map((account) => account.id).filter((id) => chosen.has(id));
      await run("setProjectAccounts", { projectId, accountIds });
    };
    const loadConnectRepos = async () => {
      if (working || !connectAccount || connectAccount.platform === "generic" || !projectId) return;
      const res = await run("reposForAccount", { accountId: connectAccount.id });
      if (res) {
        setConnectRepos(Array.isArray(res.repos) ? res.repos : []);
        setConnectReposLoaded(true);
      }
    };
    const destinationChosen = (res) => {
      if (!res) return;
      setConnectAccountId(null);
      setNotice({ kind: "ok", text: t("destinationChosen") });
    };
    const pickExistingRepo = async (fullName) => {
      if (working || !connectAccount || !projectId || !fullName) return;
      const res = await run("chooseDestination", { projectId, accountId: connectAccount.id, fullName });
      destinationChosen(res);
    };
    const pickGenericRepos = async () => {
      if (working || !connectAccount || !projectId) return;
      const urls = connectGenericText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      if (urls.length === 0) return;
      const res = await run("chooseDestination", { projectId, accountId: connectAccount.id, genericUrls: urls });
      if (res) {
        setConnectGenericText("");
        destinationChosen(res);
      }
    };
    const connectTrimmedName = connectCreateName.trim();
    const connectNameValid = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(connectTrimmedName) && !/\.git$/i.test(connectTrimmedName);
    const connectCreateAvailable = Boolean(connectAccount && connectAccount.platform !== "generic" && project.activeBranch);
    const pickNewRepo = async () => {
      if (working || !connectAccount || !projectId || !connectCreateAvailable || !connectNameValid) return;
      const res = await run("chooseDestination", {
        projectId,
        accountId: connectAccount.id,
        createName: connectTrimmedName,
        visibility: connectVisibility
      });
      destinationChosen(res);
    };
    const loadRepos = async () => {
      if (working || !targetAccount || generic) return;
      const res = await run("reposForAccount", { accountId: targetAccount.id });
      if (res) {
        setRepos(Array.isArray(res.repos) ? res.repos : []);
        setReposLoaded(true);
        setPicked([]);
      }
    };
    const togglePicked = (fullName) => {
      setPicked((previous) => previous.includes(fullName) ? previous.filter((name) => name !== fullName) : [...previous, fullName]);
    };
    const addExisting = async () => {
      if (working || !targetAccount || !projectId) return;
      if (generic) {
        const urls = genericText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (urls.length === 0) return;
        const res2 = await run("addTargets", { projectId, accountId: targetAccount.id, genericUrls: urls });
        if (res2) {
          setGenericText("");
          if (compact) setShowTargetForm(false);
          setNotice({ kind: "ok", text: t("targetAdded") });
        }
        return;
      }
      if (picked.length === 0) return;
      const res = await run("addTargets", { projectId, accountId: targetAccount.id, fullNames: picked });
      if (res) {
        setPicked([]);
        if (compact) setShowTargetForm(false);
        setNotice({ kind: "ok", text: t("targetAdded") });
      }
    };
    const trimmedCreateName = createName.trim();
    const createNameValid = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(trimmedCreateName) && !/\.git$/i.test(trimmedCreateName);
    const createAvailable = Boolean(targetAccount && !generic && project.activeBranch);
    const addCreate = async () => {
      if (working || !targetAccount || generic || !createAvailable || !createNameValid) return;
      const res = await run("addCreateTarget", {
        projectId,
        accountId: targetAccount.id,
        name: trimmedCreateName,
        visibility: createVisibility
      });
      if (res) {
        if (compact) setShowTargetForm(false);
        setNotice({ kind: "ok", text: t(createVisibility === "public" ? "createPublicTargetAdded" : "createTargetAdded") });
      }
    };
    const targetIds = (project.targets || []).map((target) => target.id);
    const validSelected = selectedTargets.filter(
      (id) => (project.targets || []).some((target) => target.id === id && selectedAccountIds.includes(target.accountId))
    );
    const manualBlockReason = selected.manualBlock ? blockText(t, selected.manualBlock) : !selected.manualReady ? t("manualBusy") : "";
    const pushNow = async () => {
      if (working || !selected.manualReady || validSelected.length === 0) return;
      const res = await run("pushNow", { projectId, targetIds: validSelected });
      if (!res) return;
      const results = Array.isArray(res.results) ? res.results : [];
      setPushResults(results);
      const allSynced = results.length > 0 && results.every((result) => result.status === "synced");
      setSelectedTargets(results.filter((result) => result.status !== "synced").map((result) => result.targetId));
      setNotice({ kind: allSynced ? "ok" : "error", text: allSynced ? t("pushDone") : t("pushPartial") });
      await refresh();
    };
    const query = repoFilter.trim().toLowerCase();
    const filteredRepos = repos.filter((repo) => !query || String(repo.fullName || "").toLowerCase().includes(query));
    const visibleRepos = filteredRepos.slice(0, 200);
    const connectQuery = connectFilter.trim().toLowerCase();
    const connectFiltered = connectRepos.filter(
      (repo) => !connectQuery || String(repo.fullName || "").toLowerCase().includes(connectQuery)
    );
    const connectVisible = connectFiltered.slice(0, 200);
    const connectPicker = !connectAccount ? null : h(
      "div",
      {
        className: "ag-form ag-connect-picker",
        role: "group",
        "aria-label": `${t("destinationPick")}: ${connectAccount.label || connectAccount.username || ""}`
      },
      h(
        "div",
        { className: "ag-inline-row", style: { justifyContent: "space-between" } },
        h("strong", null, `${t("destinationPick")} ${connectAccount.label || connectAccount.username || ""}`),
        h(
          "button",
          { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => setConnectAccountId(null) },
          t("cancel")
        )
      ),
      h("p", { className: "ag-hint" }, t("destinationHint")),
      connectAccount.platform === "generic" ? h(
        "div",
        { className: "ag-form" },
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-connect-generic" }, t("genericUrls")),
          h("textarea", {
            id: "ag-connect-generic",
            className: "ag-textarea",
            placeholder: t("genericUrlsPlaceholder"),
            value: connectGenericText,
            disabled: working,
            onChange: (event) => setConnectGenericText(event.target.value)
          })
        ),
        h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            {
              type: "button",
              className: "ag-btn ag-btn-primary",
              disabled: working || !connectGenericText.trim(),
              onClick: () => void pickGenericRepos()
            },
            t("destinationUseUrls")
          )
        )
      ) : h(
        "div",
        { className: "ag-form" },
        !connectReposLoaded ? h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            { type: "button", className: "ag-btn", disabled: working, onClick: () => void loadConnectRepos() },
            working === "reposForAccount" ? t("loadingRepos") : t("loadRepos")
          )
        ) : h(
          "div",
          { className: "ag-form" },
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-connect-search" }, t("repoSearch")),
            h("input", {
              id: "ag-connect-search",
              className: "ag-input",
              type: "search",
              placeholder: t("repoSearchPlaceholder"),
              value: connectFilter,
              disabled: working,
              onChange: (event) => setConnectFilter(event.target.value)
            })
          ),
          connectRepos.length === 0 ? h("div", { className: "ag-empty" }, t("reposEmpty")) : connectFiltered.length === 0 ? h("div", { className: "ag-empty" }, t("quickReposNone")) : h(
            "div",
            { className: "ag-check-list", role: "group", "aria-label": t("destinationExisting") },
            connectVisible.map(
              (repo) => h(
                "div",
                { key: repo.fullName, className: "ag-inline-row ag-connect-repo" },
                h(
                  "span",
                  { className: "ag-check-main" },
                  repo.fullName,
                  repo.webUrl ? h("span", { className: "ag-check-sub" }, repo.webUrl) : null
                ),
                typeof repo.private === "boolean" ? h("span", { className: "ag-tag" }, repo.private ? t("repoPrivate") : t("repoPublic")) : null,
                h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm",
                    disabled: working,
                    "aria-label": `${t("destinationUseRepo")}: ${repo.fullName}`,
                    onClick: () => void pickExistingRepo(repo.fullName)
                  },
                  t("destinationUseRepo")
                )
              )
            )
          ),
          h(
            "div",
            { className: "ag-inline-row" },
            h(
              "button",
              { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => void loadConnectRepos() },
              t("destinationRefreshRepos")
            )
          )
        ),
        h("div", { className: "ag-divider" }),
        h("div", { className: "ag-label" }, t("quickCreateNew")),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-connect-create" }, t("createRepoName")),
          h("input", {
            id: "ag-connect-create",
            className: "ag-input",
            type: "text",
            autoComplete: "off",
            spellCheck: false,
            placeholder: basename(selected?.root) || "my-project",
            value: connectCreateName,
            disabled: working,
            onChange: (event) => setConnectCreateName(event.target.value)
          })
        ),
        connectTrimmedName && !connectNameValid ? h("div", { className: "ag-inline-error" }, t("err_invalid_name")) : null,
        h(VisibilityPicker, {
          id: "connect",
          value: connectVisibility,
          onChange: setConnectVisibility,
          t,
          disabled: working
        }),
        !project.activeBranch ? h("p", { className: "ag-hint" }, t("destinationNeedBranch")) : null,
        h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            {
              type: "button",
              className: "ag-btn ag-btn-primary",
              disabled: working || !connectCreateAvailable || !connectNameValid,
              onClick: () => void pickNewRepo()
            },
            working === "chooseDestination" ? t("creatingTarget") : t("quickCreateButton")
          )
        )
      )
    );
    const accountsCard = h(
      Card,
      {
        title: t(compact ? "quickAccountsTitle" : "accounts"),
        desc: compact ? void 0 : t("targetsDesc")
      },
      accounts.length === 0 ? h("div", { className: "ag-empty" }, t(compact ? "quickAccountsEmpty" : "accountsEmpty")) : h(
        "div",
        { className: "ag-list" },
        accounts.map((account) => {
          const isEditing = tokenEditId === account.id;
          const isDeleting = deleteAccountId === account.id;
          const isSelected = selectedAccountIds.includes(account.id);
          const accountName = account.label || account.username || "";
          return h(
            "div",
            { key: account.id, className: `ag-target ag-account-row${isSelected ? "" : " ag-account-off"}` },
            h(
              "div",
              { className: "ag-target-head" },
              h(
                "div",
                { className: "ag-item-main" },
                h(
                  "div",
                  { className: "ag-target-title" },
                  h(
                    "label",
                    { className: "ag-account-pick", htmlFor: `ag-account-select-${account.id}` },
                    h("input", {
                      id: `ag-account-select-${account.id}`,
                      type: "checkbox",
                      checked: isSelected,
                      disabled: Boolean(working),
                      "aria-label": `${t("accountSelect")}: ${accountName}`,
                      onChange: (event) => void toggleAccountSelected(account.id, Boolean(event.target.checked))
                    }),
                    h("strong", null, accountName)
                  ),
                  h("span", { className: "ag-tag" }, codeText(t, "platform_", account.platform, String(account.platform || ""))),
                  !isSelected ? h("span", { className: "ag-tag ag-tag-off" }, t("accountNotSelectedTag")) : null
                ),
                h(
                  "div",
                  { className: "ag-target-meta" },
                  `@${account.username || ""}${account.serverUrl ? ` \xB7 ${account.serverUrl}` : ""}`
                )
              ),
              !isDeleting ? h(
                "div",
                { className: "ag-item-actions" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm",
                    disabled: working,
                    onClick: () => {
                      setDeleteAccountId(null);
                      setTokenEditId(isEditing ? null : account.id);
                      setNewToken("");
                    }
                  },
                  t("replaceToken")
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm ag-btn-danger",
                    disabled: working,
                    onClick: () => {
                      setTokenEditId(null);
                      setDeleteAccountId(account.id);
                    }
                  },
                  t("accountDelete")
                )
              ) : null
            ),
            isDeleting ? h(
              "div",
              { className: "ag-inline-row", style: { justifyContent: "space-between" } },
              h(
                "span",
                { className: "ag-inline-error", style: { flex: 1, minWidth: "180px" } },
                t(compact ? "quickAccountDeleteConfirm" : "accountDeleteConfirm")
              ),
              h(
                "div",
                { className: "ag-inline-row" },
                h(
                  "button",
                  { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => setDeleteAccountId(null) },
                  t("cancel")
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm ag-btn-danger",
                    disabled: working,
                    onClick: () => removeAccount(account.id)
                  },
                  t("confirm")
                )
              )
            ) : null,
            isEditing ? h(
              "form",
              { className: "ag-inline-row", onSubmit: (event) => saveToken(event, account.id) },
              h("input", {
                className: "ag-input",
                style: { flex: "1 1 190px" },
                type: "password",
                autoComplete: "off",
                spellCheck: false,
                placeholder: t("newToken"),
                "aria-label": t("newToken"),
                value: newToken,
                onChange: (event) => setNewToken(event.target.value)
              }),
              h(
                "button",
                { type: "submit", className: "ag-btn ag-btn-sm ag-btn-primary", disabled: working || !newToken.trim() },
                t("saveToken")
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "ag-btn ag-btn-sm",
                  onClick: () => {
                    setTokenEditId(null);
                    setNewToken("");
                  }
                },
                t("cancel")
              )
            ) : null
          );
        })
      ),
      connectPicker,
      accounts.length > 0 ? h("p", { className: "ag-hint" }, t("accountSelectHint")) : null,
      compact ? h(
        "div",
        { className: "ag-inline-row" },
        h(
          "button",
          {
            type: "button",
            className: "ag-btn ag-btn-sm",
            disabled: working,
            "aria-expanded": showAccountForm,
            onClick: () => setShowAccountForm((visible) => !visible)
          },
          showAccountForm ? t("cancel") : `+ ${t("quickAddAccount")}`
        )
      ) : h("div", { className: "ag-divider" }),
      !compact || showAccountForm ? h(
        "form",
        { className: "ag-form", onSubmit: (event) => void addAccount(event) },
        compact ? null : h("div", { className: "ag-label" }, t("addAccount")),
        h(
          "div",
          { className: "ag-form-grid" },
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-account-platform" }, t("platform")),
            h(
              "select",
              {
                id: "ag-account-platform",
                className: "ag-select",
                value: platform,
                disabled: working,
                onChange: (event) => {
                  setPlatform(event.target.value);
                  setServerUrl("");
                  setUsername("");
                }
              },
              PLATFORMS.map((item) => h("option", { key: item.id, value: item.id }, t(item.labelKey)))
            )
          ),
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-account-label" }, t(compact ? "quickAccountLabel" : "accountLabel")),
            h("input", {
              id: "ag-account-label",
              className: "ag-input",
              type: "text",
              placeholder: t(compact ? "quickAccountLabel" : "accountLabel"),
              value: label,
              disabled: working,
              onChange: (event) => setLabel(event.target.value)
            })
          ),
          platform !== "generic" ? h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-account-url" }, t("serverUrl")),
            h("input", {
              id: "ag-account-url",
              className: "ag-input",
              type: "url",
              autoComplete: "off",
              spellCheck: false,
              placeholder: codeText(t, "", SERVER_PLACEHOLDERS2[platform] || "", "https://"),
              value: serverUrl,
              disabled: working,
              onChange: (event) => setServerUrl(event.target.value)
            }),
            compact ? null : h("p", { className: "ag-hint" }, t("serverUrlHint"))
          ) : null,
          h(
            "div",
            { className: "ag-field" },
            h(
              "label",
              { className: "ag-field-label", htmlFor: "ag-account-username" },
              platform === "generic" || compact ? t("username") : t("usernameOptional")
            ),
            h("input", {
              id: "ag-account-username",
              className: "ag-input",
              type: "text",
              autoComplete: "off",
              spellCheck: false,
              placeholder: platform === "generic" || compact ? t("username") : t("usernameOptional"),
              value: username,
              disabled: working,
              onChange: (event) => setUsername(event.target.value)
            })
          ),
          h(
            "div",
            { className: "ag-field", style: { gridColumn: "1 / -1" } },
            h("label", { className: "ag-field-label", htmlFor: "ag-account-token" }, t(compact ? "quickToken" : "token")),
            h("input", {
              id: "ag-account-token",
              className: "ag-input",
              type: "password",
              autoComplete: "off",
              spellCheck: false,
              placeholder: t(compact ? "quickTokenPlaceholder" : "tokenPlaceholder"),
              value: token,
              disabled: working,
              onChange: (event) => setToken(event.target.value)
            })
          )
        ),
        compact ? null : h("p", { className: "ag-hint" }, codeText(t, "", `accountTokenHelp_${platform}`, "")),
        !compact && platform === "generic" ? h("p", { className: "ag-hint" }, t("usernameHintGeneric")) : null,
        compact ? null : h("p", { className: "ag-hint" }, t("accountTokenHint")),
        h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            {
              type: "submit",
              className: "ag-btn ag-btn-primary",
              disabled: working || !token.trim() || platform === "generic" && !username.trim()
            },
            working === "addAccount" ? t("addingAccount") : t(compact ? "quickAddAccount" : "addAccountButton")
          )
        )
      ) : null
    );
    const projectTargets = Array.isArray(project.targets) ? project.targets : [];
    const targetsCard = h(
      Card,
      {
        title: t(compact ? "quickReposTitle" : "targetsProject"),
        desc: compact ? void 0 : project.activeBranch ? `${t("trackedBranch")}: ${project.activeBranch}` : t("notOnBranch")
      },
      projectTargets.length === 0 ? h("div", { className: "ag-empty" }, t(compact ? "quickReposEmpty" : "targetsEmpty")) : h(
        "div",
        { className: "ag-list" },
        projectTargets.map((target) => {
          const account = accounts.find((item) => item.id === target.accountId);
          const create = target.create;
          const createStatus = create?.status;
          const pendingCreation = createStatus === "pending";
          const note = pendingCreation ? t("targetPendingRepo") : createStatus === "created" ? create?.pushedCommit ? t("targetCreatedPushPending") : t("targetCreatedRepo") : "";
          const err = target.lastError || create?.error;
          const repoUrl = create?.webUrl || target.webUrl;
          const confirming = confirmTargetId === target.id;
          return h(
            "div",
            { key: target.id, className: "ag-target" },
            h(
              "div",
              { className: "ag-target-head" },
              h(
                "div",
                { className: "ag-item-main" },
                h(
                  "div",
                  { className: "ag-target-title" },
                  h("strong", null, target.label || target.fullName || target.repoUrl || ""),
                  repoUrl && !pendingCreation ? h("a", { className: "ag-link", href: repoUrl, target: "_blank", rel: "noopener noreferrer" }, t("targetLink")) : null
                ),
                h(
                  "div",
                  { className: "ag-target-meta" },
                  `${account?.label || account?.username || "\u2014"}${account ? ` \xB7 @${account.username}` : ""}`
                )
              ),
              h(
                "div",
                { className: "ag-item-actions" },
                compact ? null : h("span", { className: "ag-tag" }, target.autoPush ? t("autoPushTarget") : t("manualPushTag")),
                !confirming ? h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm",
                    disabled: working,
                    onClick: () => setConfirmTargetId(target.id)
                  },
                  t("targetRemove")
                ) : null
              )
            ),
            note ? h("div", { className: "ag-target-note" }, note) : null,
            !selectedAccountIds.includes(target.accountId) ? h("div", { className: "ag-target-note ag-target-note-warn" }, t("targetAccountNotSelected")) : null,
            err ? h("div", { className: "ag-inline-error" }, errorText(t, err)) : null,
            target.lastPushedCommit ? h("div", { className: "ag-target-note ag-mono" }, `${t("targetLastPushed")}${String(target.lastPushedCommit).slice(0, 8)}`) : null,
            confirming ? h(
              "div",
              { className: "ag-inline-row", style: { justifyContent: "space-between" } },
              h(
                "span",
                { className: "ag-inline-error", style: { flex: 1, minWidth: "160px" } },
                t(compact ? "quickTargetDeleteConfirm" : "targetRemoveConfirm")
              ),
              h(
                "div",
                { className: "ag-inline-row" },
                h("button", { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: () => setConfirmTargetId(null) }, t("cancel")),
                h(
                  "button",
                  {
                    type: "button",
                    className: "ag-btn ag-btn-sm ag-btn-danger",
                    disabled: working,
                    onClick: async () => {
                      const res = await run("removeTarget", { projectId, targetId: target.id });
                      if (res) {
                        setConfirmTargetId(null);
                        setNotice({ kind: "ok", text: t("targetRemoved") });
                      }
                    }
                  },
                  t("confirm")
                )
              )
            ) : h(
              "div",
              { className: "ag-target-actions" },
              h(
                "div",
                { className: "ag-inline-toggle" },
                h("span", null, t("autoPushTarget")),
                h(Toggle, {
                  checked: Boolean(target.autoPush),
                  disabled: working,
                  label: `${t("autoPushTarget")}: ${target.label || target.fullName || ""}`,
                  onChange: async (next) => {
                    const res = await run("setTargetAutoPush", {
                      projectId,
                      targetId: target.id,
                      enabled: next
                    });
                    if (res) setNotice({ kind: "ok", text: next ? t("targetAutoPushOn") : t("targetAutoPushOff") });
                  }
                })
              ),
              compact ? null : h("span", { className: "ag-hint" }, target.autoPush ? t("autoPushTarget") : t("manualPushTag"))
            )
          );
        })
      ),
      compact ? h(
        "div",
        { className: "ag-inline-row" },
        accounts.length > 0 ? h(
          "button",
          {
            type: "button",
            className: "ag-btn ag-btn-sm",
            disabled: working,
            "aria-expanded": showTargetForm,
            onClick: () => setShowTargetForm((visible) => !visible)
          },
          showTargetForm ? t("cancel") : `+ ${t("quickAddRepository")}`
        ) : null
      ) : null
    );
    const manualTargets = projectTargets.filter((target) => selectedAccountIds.includes(target.accountId));
    const manualCard = h(
      Card,
      { title: t("manualTitle"), desc: t("manualHint") },
      manualTargets.length === 0 ? h("div", { className: "ag-empty" }, t("noTargetsManual")) : h(
        "div",
        { className: "ag-manual-targets", role: "group", "aria-label": t("selectTargets") },
        manualTargets.map(
          (target) => h(
            "label",
            { key: target.id, className: "ag-check" },
            h("input", {
              type: "checkbox",
              checked: validSelected.includes(target.id),
              "aria-label": `${t("pushTargetsAria")}${target.label || target.fullName || ""}`,
              onChange: () => {
                setSelectedTargets(
                  (previous) => previous.includes(target.id) ? previous.filter((id) => id !== target.id) : [...previous, target.id]
                );
              }
            }),
            h(
              "span",
              { className: "ag-check-main" },
              target.label || target.fullName || target.repoUrl,
              h("span", { className: "ag-check-sub" }, accountLabel(accounts, target.accountId))
            ),
            h(
              "span",
              { className: "ag-check-tags" },
              h("span", { className: "ag-tag" }, target.autoPush ? t("autoPushTarget") : t("manualPushTag"))
            )
          )
        )
      ),
      !selected.manualReady ? h(
        "div",
        { className: "ag-callout ag-callout-warn" },
        h("div", { className: "ag-callout-main" }, `${t("manualReadyBlocked")}${manualBlockReason}`)
      ) : null,
      pushResults.length > 0 ? h(
        "div",
        { className: "ag-push-results" },
        h("div", { className: "ag-hint", style: { fontWeight: 600 } }, t("pushOutcomes")),
        pushResults.map(
          (result, index) => h(PushResultRow, { key: `${result.targetId || "result"}-${index}`, result, t })
        )
      ) : null,
      h(
        "div",
        { className: "ag-actions-row" },
        h(
          "button",
          {
            type: "button",
            className: "ag-btn ag-btn-primary",
            disabled: working || !selected.manualReady || validSelected.length === 0,
            onClick: pushNow
          },
          working === "pushNow" ? t("pushSending") : validSelected.length > 1 ? `${t("pushSelectedCount")} (${validSelected.length})` : t("pushNow")
        )
      )
    );
    let wizard = null;
    if (compact && (!showTargetForm || accounts.length === 0)) {
    } else if (accounts.length === 0) {
      wizard = h(
        Card,
        { title: t("wizardTitle") },
        h("div", { className: "ag-empty" }, t("wizardNoAccount"))
      );
    } else if (selectedAccounts.length === 0) {
      wizard = h(
        Card,
        { title: compact ? void 0 : t("wizardTitle") },
        h("div", { className: "ag-empty" }, t("wizardNoSelectedAccount"))
      );
    } else {
      const targetAccountChoices = h(
        "div",
        { className: "ag-field" },
        h("label", { className: "ag-field-label", htmlFor: "ag-target-account" }, t("wizardAccount")),
        h(
          "select",
          {
            id: "ag-target-account",
            className: "ag-select",
            value: targetAccountId,
            disabled: working,
            onChange: (event) => setTargetAccountId(event.target.value)
          },
          selectedAccounts.map(
            (account) => h(
              "option",
              { key: account.id, value: account.id },
              `${account.label || account.username} \u2014 ${codeText(t, "platform_", account.platform, String(account.platform || ""))} @${account.username}`
            )
          )
        )
      );
      const existing = generic ? h(
        "div",
        { className: "ag-form" },
        compact ? null : h("p", { className: "ag-hint" }, t("wizardGenericHint")),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-generic-urls" }, t("genericUrls")),
          h("textarea", {
            id: "ag-generic-urls",
            className: "ag-textarea",
            placeholder: t("genericUrlsPlaceholder"),
            value: genericText,
            disabled: working,
            onChange: (event) => setGenericText(event.target.value)
          })
        ),
        h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            {
              type: "button",
              className: "ag-btn ag-btn-primary",
              disabled: working || !genericText.trim(),
              onClick: addExisting
            },
            t(compact ? "quickAddSelected" : "addSelected")
          )
        )
      ) : h(
        "div",
        { className: "ag-form" },
        !reposLoaded ? h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            { type: "button", className: "ag-btn", disabled: working, onClick: loadRepos },
            working === "reposForAccount" ? t("loadingRepos") : t("loadRepos")
          )
        ) : repos.length === 0 ? h("div", { className: "ag-empty" }, t(compact ? "quickReposNone" : "reposEmpty")) : h(
          "div",
          { className: "ag-form" },
          h(
            "div",
            { className: "ag-field" },
            h("label", { className: "ag-field-label", htmlFor: "ag-repo-search" }, t("repoSearch")),
            h("input", {
              id: "ag-repo-search",
              className: "ag-input",
              type: "search",
              placeholder: t("repoSearchPlaceholder"),
              value: repoFilter,
              onChange: (event) => setRepoFilter(event.target.value)
            })
          ),
          filteredRepos.length > 200 ? h("p", { className: "ag-hint" }, t("reposShowing")) : null,
          h(
            "div",
            { className: "ag-check-list", role: "group", "aria-label": t("loadRepos") },
            visibleRepos.map(
              (repo) => h(
                "label",
                { key: repo.fullName, className: "ag-check" },
                h("input", {
                  type: "checkbox",
                  checked: picked.includes(repo.fullName),
                  "aria-label": `${t("loadRepos")}: ${repo.fullName}`,
                  onChange: () => togglePicked(repo.fullName)
                }),
                h(
                  "span",
                  { className: "ag-check-main" },
                  repo.fullName,
                  repo.webUrl ? h("span", { className: "ag-check-sub" }, repo.webUrl) : null
                ),
                h(
                  "span",
                  { className: "ag-check-tags" },
                  typeof repo.private === "boolean" ? h("span", { className: "ag-tag" }, repo.private ? t("repoPrivate") : t("repoPublic")) : null
                )
              )
            )
          ),
          h(
            "div",
            { className: "ag-inline-row" },
            h(
              "button",
              {
                type: "button",
                className: "ag-btn ag-btn-primary",
                disabled: working || picked.length === 0,
                onClick: addExisting
              },
              t(compact ? "quickAddSelected" : "addSelected")
            )
          )
        )
      );
      const createBox = targetAccount && !generic ? h(
        "div",
        { className: "ag-form", style: { marginTop: "4px" } },
        h("div", { className: "ag-divider" }),
        h("div", { className: "ag-label" }, t(compact ? "quickCreateNew" : "createTitle")),
        compact ? null : h("p", { className: "ag-hint" }, codeText(t, "", CREATE_HINTS[targetAccount.platform] || "", "")),
        h(
          "div",
          { className: "ag-field" },
          h("label", { className: "ag-field-label", htmlFor: "ag-create-name" }, t("createRepoName")),
          h("input", {
            id: "ag-create-name",
            className: "ag-input",
            type: "text",
            autoComplete: "off",
            spellCheck: false,
            placeholder: trimmedCreateName || "my-project",
            value: createName,
            disabled: working,
            onChange: (event) => setCreateName(event.target.value)
          }),
          compact ? null : h("p", { className: "ag-hint" }, t("createRepoNameHint"))
        ),
        createName.trim() && !createNameValid ? h("div", { className: "ag-inline-error" }, t("err_invalid_name")) : null,
        h(VisibilityPicker, {
          id: "create",
          value: createVisibility,
          onChange: setCreateVisibility,
          t,
          disabled: working
        }),
        h(
          "div",
          { className: "ag-inline-row" },
          h(
            "button",
            {
              type: "button",
              className: "ag-btn ag-btn-primary",
              disabled: working || !createAvailable || !createNameValid,
              onClick: addCreate
            },
            working === "addCreateTarget" ? t("creatingTarget") : t(compact ? "quickCreateButton" : "createButton")
          )
        )
      ) : null;
      wizard = h(
        Card,
        { title: compact ? void 0 : t("wizardTitle") },
        h(
          "div",
          { className: "ag-form" },
          targetAccountChoices,
          existing,
          createBox
        )
      );
    }
    return compact ? h("div", { className: "ag-stack ag-compact-settings" }, accountsCard, targetsCard, wizard) : h("div", { className: "ag-stack" }, accountsCard, targetsCard, manualCard, wizard);
  }
  function accountLabel(accounts, accountId) {
    const account = accounts.find((item) => item.id === accountId);
    if (!account) return "\u2014";
    return `${account.label || account.username || ""} (@${account.username || ""})`;
  }

  // src/client/quick-settings.ts
  function QuickSettingsModal(props) {
    const { t, data, selected, project, busy, run, refresh, error, dismissError, onClose } = props;
    const projectId = project?.id || "";
    const [branches, setBranches] = useState([]);
    const [loadingBranches, setLoadingBranches] = useState(true);
    const [fetchingBranches, setFetchingBranches] = useState(false);
    const [notice, setNotice] = useState(null);
    const [newBranchOpen, setNewBranchOpen] = useState(false);
    const [newBranchName, setNewBranchName] = useState("");
    const branchRequest = useRef(0);
    useEffect(() => {
      let active = true;
      branchRequest.current += 1;
      setFetchingBranches(false);
      if (!projectId || typeof run !== "function") {
        setLoadingBranches(false);
        return () => {
          active = false;
        };
      }
      setLoadingBranches(true);
      setBranches([]);
      const load = async () => {
        await run("refreshLocalAccounts", {});
        if (!active) return;
        const result = await run("listBranches", { projectId });
        if (!active) return;
        if (result && Array.isArray(result.branches)) setBranches(result.branches);
        setLoadingBranches(false);
      };
      void load();
      return () => {
        active = false;
      };
    }, [projectId, run]);
    if (!project) return null;
    const currentBranch = selected?.currentBranch || null;
    const activeBranch = project.activeBranch || "";
    const working = Boolean(busy);
    const options = activeBranch && !branches.includes(activeBranch) ? [activeBranch, ...branches] : branches;
    const fetching = loadingBranches || fetchingBranches;
    const fetchBranches = async () => {
      if (!projectId || typeof run !== "function" || fetching || working) return;
      const id = ++branchRequest.current;
      setFetchingBranches(true);
      const result = await run("listBranches", { projectId });
      if (id !== branchRequest.current) return;
      setFetchingBranches(false);
      if (result && Array.isArray(result.branches)) setBranches(result.branches);
    };
    const changeBranch = async (nextBranch) => {
      if (!nextBranch || nextBranch === activeBranch || working) return;
      setNotice(null);
      await run("switchBranch", { projectId, branch: nextBranch });
    };
    const closeNewBranch = () => {
      setNewBranchOpen(false);
      setNewBranchName("");
    };
    const createBranch = async () => {
      const name = newBranchName.trim();
      if (!name || !projectId || typeof run !== "function" || working) return;
      setNotice(null);
      const result = await run("createBranch", { projectId, branch: name });
      if (!result) return;
      const listed = await run("listBranches", { projectId });
      if (listed && Array.isArray(listed.branches)) setBranches(listed.branches);
      closeNewBranch();
      setNotice({ kind: "ok", text: t("branchCreated").replace("{branch}", name) });
    };
    return h(
      ModalShell,
      {
        t,
        title: t("quickSettingsTitle"),
        onClose,
        wide: true
      },
      error ? h(Banner, {
        kind: "error",
        text: errorText(t, error),
        onDismiss: typeof dismissError === "function" ? dismissError : void 0,
        dismissLabel: t("dismiss")
      }) : null,
      notice ? h(Banner, {
        kind: notice.kind === "error" ? "error" : "ok",
        text: notice.text,
        onDismiss: () => setNotice(null),
        dismissLabel: t("dismiss")
      }) : null,
      h(
        Card,
        {
          title: t("quickBranch"),
          className: "ag-quick-card",
          actions: h(
            "div",
            { className: "ag-inline-row" },
            h(
              "button",
              {
                type: "button",
                className: "ag-btn ag-btn-sm",
                disabled: working,
                "aria-expanded": newBranchOpen,
                onClick: () => newBranchOpen ? closeNewBranch() : setNewBranchOpen(true)
              },
              t("branchNew")
            ),
            h(
              "button",
              {
                type: "button",
                className: "ag-btn ag-btn-sm",
                disabled: working || fetching,
                title: t("branchFetchHint"),
                "aria-label": t("branchFetchAria"),
                onClick: () => void fetchBranches()
              },
              fetching ? t("fetching") : t("fetch")
            )
          )
        },
        h(
          "div",
          { className: "ag-stack" },
          h(
            "select",
            {
              id: "ag-quick-branch",
              className: "ag-select",
              "aria-label": t("quickBranch"),
              value: activeBranch,
              disabled: working || loadingBranches,
              onChange: (event) => void changeBranch(String(event?.target?.value || ""))
            },
            !activeBranch ? h("option", { value: "" }, t("notOnBranch")) : null,
            options.length > 0 ? options.map((branch) => h("option", { key: branch, value: branch }, branch)) : h("option", { value: activeBranch || "" }, loadingBranches ? t("quickLoadingBranches") : t("quickNoBranches"))
          ),
          newBranchOpen ? h(
            "form",
            {
              className: "ag-inline-row",
              onSubmit: (event) => {
                event?.preventDefault?.();
                void createBranch();
              }
            },
            h("input", {
              id: "ag-quick-new-branch",
              className: "ag-input",
              style: { flex: 1, minWidth: "140px" },
              type: "text",
              autoComplete: "off",
              spellCheck: false,
              maxLength: 200,
              placeholder: t("branchNewPlaceholder"),
              "aria-label": t("branchNewPlaceholder"),
              value: newBranchName,
              disabled: working,
              autoFocus: true,
              onChange: (event) => setNewBranchName(String(event?.target?.value ?? ""))
            }),
            h(
              "button",
              {
                type: "submit",
                className: "ag-btn ag-btn-sm ag-btn-primary",
                disabled: working || !newBranchName.trim()
              },
              t("branchNewCreate")
            ),
            h(
              "button",
              { type: "button", className: "ag-btn ag-btn-sm", disabled: working, onClick: closeNewBranch },
              t("cancel")
            )
          ) : null,
          !loadingBranches && branches.length > 0 ? h("p", { className: "ag-hint" }, t("quickBranchHint")) : null,
          currentBranch && currentBranch !== activeBranch ? h("p", { className: "ag-hint" }, `${t("currentBranch")}: ${currentBranch}`) : null
        )
      ),
      data ? h(ModelSection, {
        data,
        selected,
        project,
        t,
        busy,
        run,
        refresh,
        setNotice,
        compact: true
      }) : null,
      data ? h(TargetsSection, {
        data,
        selected,
        project,
        t,
        busy,
        run,
        refresh,
        setNotice,
        compact: true
      }) : null
    );
  }

  // src/client/app.ts
  var TABS = [
    { id: "overview", key: "tabOverview" },
    { id: "model", key: "tabModel" },
    { id: "targets", key: "tabTargets" },
    { id: "activity", key: "tabActivity" }
  ];
  function StyleTag() {
    return h("style", { key: "auto-git-styles" }, STYLES);
  }
  function QuickSwitch(props) {
    const { t, callRemote, sessionId } = props;
    const [open, setOpen] = useState(false);
    const [setupOpen, setSetupOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [position, setPosition] = useState({ left: 12, top: 12 });
    const triggerRef = useRef(null);
    const popoverRef = useRef(null);
    const ag = useAutoGit(callRemote, sessionId);
    const data = ag.data;
    const selected = data?.selected || null;
    const project = selected?.projectId ? (data.projects || []).find((entry) => entry.id === selected.projectId) : null;
    const projectId = project?.id || "";
    const [branches, setBranches] = useState(null);
    const [showBranches, setShowBranches] = useState(false);
    useEffect(() => {
      if (!open || !projectId) {
        setShowBranches(false);
        return void 0;
      }
      let active = true;
      setBranches(null);
      void ag.run("listBranches", { projectId }).then((result) => {
        if (!active) return;
        setBranches(result && Array.isArray(result.branches) ? result.branches : []);
      });
      return () => {
        active = false;
      };
    }, [open, projectId, ag.run]);
    useEffect(() => {
      if (!open) return void 0;
      const place = () => {
        const rect = triggerRef.current?.getBoundingClientRect?.();
        if (!rect || typeof window === "undefined") return;
        const width = Math.min(340, window.innerWidth - 24);
        const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
        const top = Math.max(12, Math.min(rect.bottom + 8, Math.max(12, window.innerHeight - 420)));
        setPosition({ left, top });
      };
      place();
      window.addEventListener("resize", place);
      window.addEventListener("scroll", place, true);
      const onPointerDown = (event) => {
        const target = event?.target;
        if (triggerRef.current?.contains?.(target) || popoverRef.current?.contains?.(target)) return;
        setOpen(false);
      };
      const onKeyDown = (event) => {
        if (event?.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        window.removeEventListener("resize", place);
        window.removeEventListener("scroll", place, true);
        document.removeEventListener("mousedown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [open]);
    const openQuickSettings = () => {
      if (typeof ag.dismissError === "function") ag.dismissError();
      setOpen(false);
      setSetupOpen(false);
      setSettingsOpen(true);
    };
    const needsSetup = Boolean(selected && !selected.inGit && !selected.forgotten);
    const status = needsSetup ? void 0 : selected?.status;
    const label = needsSetup ? t("quickConnectAria") : status ? `${t("quickAria")} \u2014 ${statusLabel(t, status)}` : t("quickAria");
    const busy = Boolean(ag.busy);
    const isOn = Boolean(project?.enabled && data?.masterEnabled);
    const showSettings = Boolean(project && selected?.inGit && !selected?.forgotten);
    const toggle = (method, payload) => {
      void ag.run(method, { projectId: project?.id, ...payload });
    };
    const currentBranch = selected?.currentBranch || null;
    const branchList = Array.isArray(branches) ? branches : [];
    const loadingBranches = open && Boolean(projectId) && branches === null;
    const branchOptions = currentBranch && !branchList.includes(currentBranch) ? [currentBranch, ...branchList] : branchList;
    const branchLabel = loadingBranches ? t("quickLoadingBranches") : currentBranch || (selected?.detached ? t("detachedLabel") : t("quickNoBranches"));
    const changeBranch = async (nextBranch) => {
      if (!nextBranch || !projectId || nextBranch === currentBranch || busy) return;
      const res = await ag.run("switchBranch", { projectId, branch: nextBranch });
      if (res) setShowBranches(false);
    };
    let content;
    if (!data) {
      content = ag.error ? h(Banner, {
        kind: "error",
        text: errorText(t, ag.error),
        action: t("retry"),
        onAction: () => {
          ag.dismissError();
          void ag.load();
        }
      }) : h("div", { className: "ag-hint" }, t("loading"));
    } else if (!selected) {
      content = h("div", { className: "ag-hint" }, t("quickNoProject"));
    } else if (!selected.inGit) {
      content = h("div", { className: "ag-hint" }, t("quickNotGit"));
    } else if (selected.forgotten) {
      content = h("div", { className: "ag-hint" }, t("quickForgotten"));
    } else if (!project) {
      content = h("div", { className: "ag-hint" }, t("quickNoProject"));
    } else {
      const modelReady = Boolean(data.modelConfigured && data.modelAvailable);
      content = h(
        "div",
        { className: "ag-pop-section" },
        h(
          "div",
          { className: "ag-pop-row" },
          h("span", { className: "ag-label" }, t("projectControl")),
          h(OnOffSwitch, {
            checked: isOn,
            disabled: busy,
            label: t("projectControl"),
            onLabel: t("switchOn"),
            offLabel: t("switchOff"),
            onChange: (next) => toggle("toggleProject", { enabled: next })
          })
        ),
        h(
          "div",
          { className: "ag-pop-row" },
          h("span", { className: "ag-label" }, t("autoCommit")),
          h(Toggle, {
            checked: Boolean(project.autoCommit),
            disabled: busy || !project.enabled || !modelReady,
            label: t("autoCommit"),
            onChange: (next) => toggle("setProjectOptions", { autoCommit: next })
          })
        ),
        h(
          "div",
          { className: "ag-pop-row" },
          h("span", { className: "ag-label" }, t("autoPush")),
          h(Toggle, {
            checked: Boolean(project.autoPush),
            disabled: busy || !project.enabled,
            label: t("autoPush"),
            onChange: (next) => toggle("setProjectOptions", { autoPush: next })
          })
        ),
        h(
          "div",
          { className: "ag-pop-row ag-pop-branch" },
          h("span", { className: "ag-label" }, t("quickBranch")),
          h(
            "button",
            {
              type: "button",
              className: "ag-branch-btn",
              "aria-haspopup": "menu",
              "aria-expanded": showBranches ? "true" : "false",
              "aria-label": `${t("quickBranch")}: ${branchLabel}`,
              title: t("quickBranchHint"),
              disabled: busy || loadingBranches || branchOptions.length === 0,
              onClick: () => setShowBranches((value) => !value)
            },
            h(BranchIcon, { size: 13 }),
            h("span", { className: "ag-branch-btn-name" }, branchLabel),
            h("span", { className: "ag-branch-caret", "aria-hidden": "true" }, showBranches ? "\u25B4" : "\u25BE")
          )
        ),
        showBranches && branchOptions.length > 0 ? h(
          "div",
          { className: "ag-branch-menu", role: "menu", "aria-label": t("quickBranch") },
          branchOptions.map(
            (branch) => h(
              "button",
              {
                key: branch,
                type: "button",
                role: "menuitemradio",
                "aria-checked": branch === currentBranch ? "true" : "false",
                className: "ag-branch-opt",
                disabled: busy,
                onClick: () => void changeBranch(branch)
              },
              h("span", { className: "ag-branch-opt-name" }, branch),
              branch === currentBranch ? h("span", { className: "ag-branch-check", "aria-hidden": "true" }, "\u2713") : null
            )
          )
        ) : null
      );
    }
    return h(
      "div",
      { className: "ag-quick" },
      h(StyleTag, null),
      h(
        "button",
        {
          ref: triggerRef,
          type: "button",
          className: "ag-quick-btn",
          "aria-label": label,
          "aria-haspopup": "dialog",
          "aria-expanded": open ? "true" : "false",
          title: t("quickAria"),
          onClick: () => {
            if (needsSetup) {
              if (typeof ag.dismissError === "function") ag.dismissError();
              setOpen(false);
              setSetupOpen(true);
            } else {
              setOpen((value) => !value);
            }
          }
        },
        h("span", { className: "ag-dot", "data-tone": isOn ? "success" : "muted", "aria-hidden": "true" }),
        h("span", { className: "ag-quick-name" }, t("brand"))
      ),
      open ? h(
        "div",
        {
          ref: popoverRef,
          className: "ag-popover",
          role: "dialog",
          "aria-label": t("quickTitle"),
          style: { left: `${position.left}px`, top: `${position.top}px` }
        },
        h(
          "div",
          { className: "ag-pop-head" },
          h(
            "div",
            { style: { display: "flex", alignItems: "flex-start", gap: "9px", minWidth: 0 } },
            h(Mark, { size: 24 }),
            h(
              "div",
              { style: { minWidth: 0 } },
              h("p", { className: "ag-pop-title" }, t("quickTitle")),
              h("p", { className: "ag-pop-sub" }, project ? basename(project.root) : t("quickHint"))
            )
          )
        ),
        ag.error && data ? h(Banner, {
          kind: "error",
          text: errorText(t, ag.error),
          action: t("retry"),
          onAction: () => {
            ag.dismissError();
            void ag.load();
          },
          onDismiss: ag.dismissError,
          dismissLabel: t("dismiss")
        }) : null,
        content,
        showSettings ? h(
          "button",
          {
            type: "button",
            className: "ag-pop-settings",
            "aria-label": t("quickOpenSettings"),
            title: t("quickOpenSettings"),
            onClick: openQuickSettings
          },
          h(GearIcon, { size: 14 }),
          h("span", null, t("quickSettingsButton")),
          h("span", { className: "ag-pop-settings-chevron", "aria-hidden": "true" }, "\u203A")
        ) : null
      ) : null,
      setupOpen ? h(RepositorySetupModal, {
        t,
        data,
        sessionId,
        root: selected?.root || "",
        run: ag.run,
        refresh: ag.refresh,
        error: ag.error,
        dismissError: ag.dismissError,
        busy: Boolean(ag.busy),
        onClose: () => {
          setSetupOpen(false);
          if (typeof ag.dismissError === "function") ag.dismissError();
        },
        onDone: () => {
          setSetupOpen(false);
          setOpen(true);
        }
      }) : null,
      settingsOpen && showSettings ? h(QuickSettingsModal, {
        t,
        data,
        selected,
        project,
        busy: ag.busy,
        run: ag.run,
        refresh: ag.refresh,
        error: ag.error,
        dismissError: ag.dismissError,
        onClose: () => {
          setSettingsOpen(false);
          if (typeof ag.dismissError === "function") ag.dismissError();
        }
      }) : null
    );
  }
  function Panel(props) {
    const { t, callRemote } = props;
    const [projectId, setProjectId] = useState(null);
    const [section, setSection] = useState("overview");
    const [notice, setNotice] = useState(null);
    const ag = useAutoGit(callRemote, void 0, projectId);
    const { data, error, busy, run, refresh, dismissError } = ag;
    const localRequested = useRef(false);
    useEffect(() => {
      if (!notice) return void 0;
      const timer = setTimeout(() => setNotice(null), 6e3);
      return () => clearTimeout(timer);
    }, [notice]);
    useEffect(() => {
      if (!data || localRequested.current) return;
      localRequested.current = true;
      void run("refreshLocalAccounts", {}).catch(() => void 0);
    }, [data, run]);
    const selected = data?.selected || null;
    const projects = Array.isArray(data?.projects) ? data.projects : [];
    const project = selected?.projectId ? projects.find((entry) => entry.id === selected.projectId) : null;
    const manualChoice = projectId || (selected?.projectId ? "__live__" : "__none__");
    const hasChoice = projects.length > 0 || Boolean(selected?.projectId);
    const changeProject = (event) => {
      const value = String(event?.target?.value || "");
      setNotice(null);
      setSection("overview");
      dismissError();
      if (value === "__live__" || value === "__none__" || !value) setProjectId(null);
      else setProjectId(value);
    };
    const options = [];
    if (!projectId && selected?.projectId) {
      options.push(
        h("option", { key: "__live__", value: "__live__" }, `${t("currentChatProject")} \u2014 ${basename(selected.root)}`)
      );
    }
    for (const entry of projects) {
      options.push(h("option", { key: entry.id, value: entry.id }, `${basename(entry.root)} \u2014 ${entry.root}`));
    }
    if (!projectId && !selected?.projectId) {
      options.push(h("option", { key: "__none__", value: "__none__", disabled: true }, t("projectPlaceholder")));
    }
    const header = h(
      "div",
      { className: "ag-head" },
      h(
        "div",
        { className: "ag-title-wrap" },
        h(Mark, { size: 32 }),
        h(
          "div",
          { style: { minWidth: 0 } },
          h("h2", { className: "ag-title" }, t("brand")),
          h("p", { className: "ag-subtitle" }, t("subtitle"))
        )
      ),
      h(
        "div",
        { className: "ag-head-actions" },
        selected ? h(StatusPill, { status: selected.status, t }) : null,
        h(
          "button",
          {
            type: "button",
            className: "ag-btn ag-btn-sm",
            disabled: Boolean(busy),
            onClick: () => {
              dismissError();
              void refresh();
            }
          },
          t("refresh")
        )
      )
    );
    const style = h(StyleTag, null);
    if (!data) {
      return h(
        "div",
        { className: "ag-root" },
        style,
        header,
        error ? h(
          Card,
          null,
          h(Banner, {
            kind: "error",
            text: errorText(t, error),
            action: t("retry"),
            onAction: () => {
              dismissError();
              void refresh();
            }
          })
        ) : h("div", { className: "ag-empty", style: { marginTop: "10px" } }, t("loading"))
      );
    }
    const shared = {
      data,
      selected,
      project,
      t,
      busy,
      run,
      refresh,
      error,
      dismissError,
      setNotice,
      setProjectId
    };
    let content;
    if (section === "model") content = h(ModelSection, shared);
    else if (section === "targets") content = h(TargetsSection, shared);
    else if (section === "activity") content = h(ActivitySection, shared);
    else content = h(OverviewSection, shared);
    return h(
      "div",
      { className: "ag-root" },
      style,
      header,
      h(
        "div",
        { className: "ag-toolbar" },
        h("label", { htmlFor: "ag-auto-git-project", className: "ag-label" }, t("project")),
        h(
          "select",
          {
            id: "ag-auto-git-project",
            className: "ag-select ag-project-select",
            value: manualChoice,
            disabled: !hasChoice,
            "aria-label": t("chooseProjectAria"),
            onChange: changeProject
          },
          options
        )
      ),
      error ? h(Banner, {
        kind: "error",
        text: errorText(t, error),
        action: t("retry"),
        onAction: () => {
          dismissError();
          void refresh();
        },
        onDismiss: dismissError,
        dismissLabel: t("dismiss")
      }) : null,
      notice ? h(Banner, {
        kind: notice.kind === "error" ? "error" : "ok",
        text: notice.text,
        onDismiss: () => setNotice(null),
        dismissLabel: t("dismiss")
      }) : null,
      h(
        "div",
        { className: "ag-tabs", role: "tablist", "aria-label": t("brand") },
        TABS.map(
          (tab) => h(
            "button",
            {
              key: tab.id,
              type: "button",
              role: "tab",
              className: "ag-tab",
              "aria-selected": section === tab.id ? "true" : "false",
              onClick: () => {
                setNotice(null);
                setSection(tab.id);
              }
            },
            t(tab.key)
          )
        )
      ),
      h("div", { role: "tabpanel" }, content)
    );
  }
  var inject = ["slots", "locale", "remote"];
  function apply(ctx) {
    ctx.effect(() => ctx.locale.register("autoGit", DICTS), "auto-git: panel strings");
    const t = ctx.locale.bind("autoGit");
    let mounting = null;
    const ensureMounted = () => {
      if (!mounting) {
        mounting = Promise.resolve(ctx.remote.$mount(CLIENT_CONTRIBUTION)).catch((mountError) => {
          mounting = null;
          throw mountError;
        });
      }
      return mounting;
    };
    const callRemote = async (method, payload = {}) => {
      await ensureMounted();
      const remote = ctx.get("remote.autoGit");
      if (!remote || typeof remote[method] !== "function") {
        const unavailable = new Error(`Auto Git remote method ${method} is unavailable`);
        unavailable.code = "remote_unavailable";
        throw unavailable;
      }
      const result = await remote[method](payload ?? {});
      if (result && result.ok === false) {
        const failure = result.error || {};
        const callError = new Error(String(failure.message ?? failure.code ?? "Auto Git request failed"));
        callError.code = String(failure.code ?? "unknown");
        throw callError;
      }
      return result && result.ok === true ? result.value : result;
    };
    const PanelPage = () => h(Panel, { t, callRemote });
    const QuickSlot = (props) => h(QuickSwitch, { ...props, t, callRemote });
    ctx.slots.inject(
      "plugins.tab",
      () => ctx.slots.register(
        {
          name: "plugins.tab",
          id: "auto-git",
          order: 65,
          label: () => t("brand"),
          locale: "autoGit"
        },
        PanelPage
      )
    );
    ctx.slots.inject(
      "conversation.session.header.utilities",
      () => ctx.slots.register(
        {
          name: "conversation.session.header.utilities",
          id: "auto-git-quick",
          order: -4,
          locale: "autoGit",
          inject: (sessionId) => ({ sessionId })
        },
        QuickSlot
      )
    );
  }
  return __toCommonJS(app_exports);
})();
return __AUTO_GIT_EXPORT__;
  }
});
