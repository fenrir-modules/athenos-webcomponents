#!/usr/bin/env node
// The release flow's workflow lint on this repo (part of `npm run lint`).
//
// fenrir infra/release/tests/workflow-lint.sh holds the rules for
// .github/workflows (only release.yml, tag and manual triggers, minimal
// permissions, actions pinned by commit SHA, no upload that replaces a
// published release asset); this script only finds and runs it:
//   - from RELEASE_TOOLS (fenrir infra/release) when release.sh runs the gates;
//   - else from the sibling checkout ../../fenrir/infra/release;
//   - else (CI checks out only this repo) it reports SKIPPED, which is no pass.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tools = process.env.RELEASE_TOOLS || join(ROOT, '..', '..', 'fenrir', 'infra', 'release');
const lint = join(tools, 'tests', 'workflow-lint.sh');

if (!existsSync(lint)) {
  console.log(
    `workflow-lint: SKIPPED (${lint} not found; set RELEASE_TOOLS=<fenrir>/infra/release)`
  );
  process.exit(0);
}
const run = spawnSync('bash', [lint, ROOT], { stdio: 'inherit' });
if (run.error) {
  console.error(`workflow-lint: could not run bash: ${run.error.message}`);
  process.exit(1);
}
process.exit(run.status ?? 1);
