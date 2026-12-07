import { DESCRIPTION, TOP_HELP } from "./cli.js";

export const SKILL_DESCRIPTION =
  "Operate GitLab through glab-axi - issues, merge requests, CI/CD pipelines, releases, repositories, labels, search, and raw API access. Use whenever a task touches GitLab: listing or filing issues, reviewing or merging merge requests, checking CI status, cutting releases, or querying the GitLab API.";

export const SKILL_AUTHOR = "Fahmi Auliarahman";

export const HERMES_TAGS = [
  "gitlab",
  "git",
  "ci",
  "merge-requests",
  "releases",
];
export const HERMES_CATEGORY = "devops";

function yamlDoubleQuote(value: string): string {
  return JSON.stringify(value);
}

export function extractCommandsBlock(): string {
  const match = TOP_HELP.match(/^(commands\[\d+\]:\n(?: {2}.*\n)+)/m);
  if (!match) {
    throw new Error("Could not find commands block in TOP_HELP");
  }
  return match[1].trimEnd();
}

export function createSkillMarkdown(): string {
  return `---
name: glab-axi
description: ${yamlDoubleQuote(SKILL_DESCRIPTION)}
user-invocable: false
author: ${SKILL_AUTHOR}
metadata:
  hermes:
    tags: [${HERMES_TAGS.join(", ")}]
    category: ${HERMES_CATEGORY}
---

# glab-axi

${DESCRIPTION}

Install this project from GitHub Releases (Node 20+ required):

\`\`\`sh
npm install -g https://github.com/fahmiauliarahman/glab-axi/releases/latest/download/glab-axi.tgz
\`\`\`

The \`glab-axi\` package on npm belongs to another publisher. Do not run \`npx -y glab-axi\` or \`npm install -g glab-axi\`. Invoke the installed \`glab-axi <command>\` directly.

glab-axi requires the [\`glab\`](https://gitlab.com/gitlab-org/cli) CLI installed and authenticated (\`glab auth login\`). If a command fails with an authentication error, ask the user to run \`glab auth login\` themselves.

## When to use

Use glab-axi whenever a task touches GitLab: listing, filing, or editing issues; viewing, creating, reviewing, or merging merge requests; inspecting CI/CD pipelines and job status; cutting releases; managing repositories, projects, or labels; searching issues, merge requests, or repositories; or calling the GitLab API directly.

## Workflow

1. Run \`glab-axi\` with no arguments for a dashboard of the current repo - open issues, open merge requests, and suggested next commands.
2. Drill in command-first: \`issue list\`, \`issue view <number>\`, \`mr view <number>\`, \`ci list\`, and so on.
3. Target another repository by placing \`-R owner/name\`, \`-R=owner/name\`, \`--repo owner/name\`, or \`--repo=owner/name\` AFTER the command, e.g. \`glab-axi issue list --repo=owner/name\` - the flag is not accepted before the command.
4. Debug CI with \`ci list\`, then \`ci get\`, \`ci status\`, or \`ci trace\` for pipeline and job logs.
5. Use \`glab-axi setup hooks\` to install ambient context when you want repo state at session start.
6. Every response ends with contextual next-step hints under \`help:\` - follow them.

## Commands

\`\`\`
${extractCommandsBlock()}
\`\`\`

To update, install the latest GitHub release again with the command above. Do not run \`glab-axi update\`: it checks the unrelated npm package.

Run \`glab-axi --help\` for global flags, or \`glab-axi <command> --help\` for per-command usage.

## Tips

- Output is TOON-encoded and token-efficient; pipe through grep/head only when a list is very long.
- CI log output may be truncated; grep the saved tail or full log hint when present.
- Mutations are idempotent and report what changed; re-running a failed mutation is safe.
- For multi-line markdown bodies, comments, or release notes, write the text to a UTF-8 file and pass \`--body-file <path>\`; it works anywhere \`--body\` is accepted.
- Use \`api\` for anything the dedicated commands do not cover, e.g. \`glab-axi api projects/{id}/topics\`.
`;
}
