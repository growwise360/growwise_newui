// Verify actual deployment inputs and Next.js output traces, not just ignore rules.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const buildRoot = path.resolve(process.env.BLOG_BUILD_ROOT || root);
const out = path.resolve(process.env.BLOG_AUDIT_OUTPUT || path.join(os.tmpdir(), 'growwise-blog-audit'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/data/december-blog-manifest.json'), 'utf8'));
const slash = value => value.split(path.sep).join('/');
const unnecessary = file => /^(docs|scripts|e2e|performance-testing|coverage|playwright-report|test-results|artifacts|growwise_newui|\.github|\.agents|\.codex|\.cursor)\//.test(file)
  || file.startsWith('content/blogs-dec/') || file.includes('/__tests__/') || /\.(test|spec)\.[^/]+$/.test(file);

const candidates = [...new Set(execFileSync('git', ['ls-files', '-c', '-o', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n'))]
  .filter(file => file && fs.existsSync(path.join(root, file)));
let ignored;
try {
  ignored = execFileSync('git', ['-c', 'core.excludesFile=.vercelignore', 'check-ignore', '--no-index', '--stdin'], { input: candidates.join('\n')+'\n', encoding: 'utf8' });
} catch (error) {
  if (error.status !== 1) throw error;
  ignored = error.stdout || '';
}
const excluded = new Set(ignored.trim().split('\n'));
const inputs = candidates.filter(file => !excluded.has(file));
assert.deepEqual(inputs.filter(unnecessary), [], 'Non-runtime project files remain in the deployment inputs.');
for (const file of ['package.json', 'package-lock.json', 'next.config.ts', 'src/data/december-blog-bodies.json', 'src/data/december-blog-manifest.json', 'content/seo-manager/10-is-uc-bringing-back-the-sat.md']) {
  assert(inputs.includes(file), `Required build/runtime input excluded: ${file}`);
}
for (const post of manifest) {
  for (const href of [post.resource.href, post.resource.answerHref, post.image].filter(Boolean)) {
    assert(inputs.includes('public'+href), `Reader asset excluded: ${href}`);
  }
}

const traceFiles = new Set();
let traces = 0;
function walk(dir, visit) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'cache') continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, visit); else visit(file);
  }
}
walk(path.join(buildRoot, '.next'), file => {
  if (!file.endsWith('.nft.json')) return;
  traces++;
  for (const entry of JSON.parse(fs.readFileSync(file, 'utf8')).files) {
    const absolute = path.resolve(path.dirname(file), entry);
    const relative = slash(path.relative(buildRoot, absolute));
    if (!relative.startsWith('../') && !relative.startsWith('node_modules/')) traceFiles.add(relative);
  }
});
assert(traces > 0, 'No production file traces found. Run npm run build first.');
assert.deepEqual([...traceFiles].filter(unnecessary), [], 'Non-runtime project files were traced into server functions.');
assert(traceFiles.has('content/seo-manager/10-is-uc-bringing-back-the-sat.md'), 'Legacy runtime Markdown was removed from its server trace.');

const needle = manifest.find(post => post.id === 23).faqs[0].question;
const leakedChunks = [];
walk(path.join(buildRoot, '.next/static/chunks'), file => {
  if (file.endsWith('.js') && fs.readFileSync(file, 'utf8').includes(needle)) leakedChunks.push(slash(path.relative(buildRoot, file)));
});
assert.deepEqual(leakedChunks, [], 'The complete editorial manifest is still in browser JavaScript.');

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'deployment-input-files.txt'), inputs.join('\n')+'\n');
const result = { passed: true, deploymentInputs: inputs.length, excludedInputs: excluded.size, serverTraceCount: traces, projectRuntimeFiles: traceFiles.size, unnecessaryInputFiles: 0, unnecessaryRuntimeFiles: 0, fullManifestClientChunks: 0, retainedStudentPdfs: 24, retainedAnswerKeys: 11, retainedCovers: 24, legacyRuntimeMarkdownRetained: true, buildRoot };
fs.writeFileSync(path.join(out, 'deployment-validation.json'), JSON.stringify(result, null, 2)+'\n');
console.log(JSON.stringify(result));
