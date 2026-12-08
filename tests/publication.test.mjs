import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve, sep } from 'node:path';
import { test } from 'node:test';

const site = resolve('website');
const emails = /[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}\b/gi;
const githubNoReply = /^(?:\d+\+)?[a-z0-9](?:[a-z0-9-]*[a-z0-9])?@users\.noreply\.github\.com$/i;
const credentials = {
  'private key': /-----BEGIN (?:(?:RSA|EC|DSA|OPENSSH|PGP) )?PRIVATE KEY(?: BLOCK)?-----/,
  'GitHub token': /\b(?:gh[pousr]_[a-z0-9]{30,}|github_pat_[a-z0-9_]{40,})\b/i,
  'AWS access key': /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  'OpenAI key': /\bsk-(?:proj-|svcacct-)?[a-z0-9_-]{36,}\b/i,
  'Slack token': /\bxox[baprs]-[a-z0-9-]{10,}\b/i,
  'Google API key': /\bAIza[0-9A-Za-z_-]{35}\b/,
  'credential assignment': /\b(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*[:=]\s*["'][a-z0-9+/_=-]{16,}["']/i,
};
const assistantNames = /\b(?:codex|chatgpt|openai|claude|anthropic|copilot|gemini|cursor|assistant|bot)\b/i;

function git(args, encoding = 'utf8') {
  return execFileSync('git', args, { encoding, maxBuffer: 32 * 1024 * 1024 });
}

function privacyIssues(text) {
  const issues = [];
  if ([...text.matchAll(emails)].some(([address]) => !githubNoReply.test(address))) {
    issues.push('non-GitHub email address');
  }
  for (const [type, pattern] of Object.entries(credentials)) {
    if (pattern.test(text)) issues.push(type);
  }
  for (const [trailer] of text.matchAll(/^\s*co-authored-by\s*:.*$/gim)) {
    const attribution = trailer.match(/:\s*([^<>\r\n]+)\s+<([^<>\s]+)>\s*$/);
    if (!attribution || assistantNames.test(attribution[1]) ||
        assistantNames.test(attribution[2]) || !githubNoReply.test(attribution[2])) {
      issues.push('unauthorized co-author trailer');
    }
  }
  return issues;
}

function inspectFile(path, bytes, scope) {
  const pathIssues = privacyIssues(path);
  const issues = [...pathIssues, ...privacyIssues(bytes.toString('latin1'))];
  const fileName = basename(path);
  if (/^(?:\.env(?:\..*)?|\.npmrc|id_(?:rsa|ed25519)|credentials\.json)$/i.test(fileName)) {
    issues.push('credential file');
  }
  const metadataChunks = new Set(['EXIF', 'XMP ']);
  if (path.endsWith('.webp')) {
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', 'Expected a WebP RIFF file');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', 'Expected a WebP asset');
    for (let offset = 12; offset + 8 <= bytes.length;) {
      if (metadataChunks.has(bytes.toString('ascii', offset, offset + 4))) issues.push('image metadata');
      const size = bytes.readUInt32LE(offset + 4);
      offset += 8 + size + (size % 2);
    }
  }
  const description = pathIssues.length ? scope : scope + ' ' + path;
  assert.deepEqual(issues, [], description + ' contains privacy violations');
}

test('privacy rules handle credentials and contributor attribution', () => {
  const human = 'Contributor <1234+human@' + 'users.noreply.github.com>';
  const personal = 'Contributor <human@' + 'example.net>';
  const assistant = 'Codex <1234+bot@' + 'users.noreply.github.com>';
  const coauthor = 'Co-authored-' + 'by: ';
  assert.deepEqual(privacyIssues(coauthor + human), []);
  assert.deepEqual(privacyIssues(coauthor + personal), ['non-GitHub email address', 'unauthorized co-author trailer']);
  assert.deepEqual(privacyIssues(coauthor + assistant), ['unauthorized co-author trailer']);
  assert.deepEqual(privacyIssues('ghp_' + 'a'.repeat(36)), ['GitHub token']);
});

test('tracked files and all reachable Git history meet publication privacy rules', () => {
  for (const path of git(['ls-files', '-z']).split('\0').filter(Boolean)) {
    inspectFile(path, readFileSync(path), 'Tracked file');
  }

  const seen = new Set();
  const commits = git(['rev-list', '--all', '--ignore-missing', 'HEAD']).trim().split('\n').filter(Boolean);
  for (const sha of commits) {
    const [names, authorEmail, committerEmail, ...message] =
      git(['show', '-s', '--format=%an <%ae> %cn <%ce>%n%ae%n%ce%n%B', sha]).split('\n');
    assert.ok(githubNoReply.test(authorEmail) && githubNoReply.test(committerEmail), 'Commit must use GitHub no-reply addresses: ' + sha);
    assert.deepEqual(privacyIssues([names, ...message].join('\n')), [], 'Commit contains privacy violations: ' + sha);
    const entries = git(['ls-tree', '-r', '-z', sha]).split('\0').filter(Boolean);
    for (const entry of entries) {
      const separator = entry.indexOf('\t');
      const [, type, object] = entry.slice(0, separator).split(' ');
      const path = entry.slice(separator + 1);
      assert.deepEqual(privacyIssues(path), [], 'Historical filename contains privacy violations: ' + sha);
      if (type !== 'blob' || seen.has(object + ':' + path)) continue;
      seen.add(object + ':' + path);
      inspectFile(path, git(['cat-file', 'blob', object], 'buffer'), 'Historical file');
    }
  }
});

test('site routes, anchor links and image descriptions are valid', () => {
  for (const page of ['index.html', 'documentation.html']) {
    const path = resolve(site, page);
    const markup = readFileSync(path, 'utf8');
    assert.match(markup, /<html lang="en">/);
    assert.match(markup, /<meta name="viewport"/);
    assert.equal([...markup.matchAll(/<h1\b/g)].length, 1);
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, 'Duplicate id in ' + page);
    assert.ok(ids.includes('main'), 'Missing main landmark in ' + page);
    for (const [tag] of markup.matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\balt="[^"]+"/);
    for (const [, url] of markup.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (url.startsWith('https://')) continue;
      const [resource, fragment] = url.split('#');
      let target = resource ? resolve(dirname(path), resource) : path;
      assert.ok(target === site || target.startsWith(site + sep), 'Link escapes website directory: ' + url);
      if (statSync(target).isDirectory()) target = resolve(target, 'index.html');
      assert.ok(statSync(target).isFile(), page + ' links to an invalid resource: ' + url);
      if (fragment) assert.ok(readFileSync(target, 'utf8').includes('id="' + fragment + '"'), 'Missing anchor: ' + url);
    }
  }
});
