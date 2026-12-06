#!/usr/bin/env node
'use strict';

// CLI: linkedin-text-formatter [--text "..." | stdin] [--count] [--json]

const { formatMarkdown, countChars } = require('../src/index.js');

const LINKEDIN_LIMIT = 3000;

function usage() {
  return [
    'Usage: linkedin-text-formatter [--text "..." | stdin] [--count] [--json]',
    '',
    'Options:',
    '  --text "..."   Markdown text to format (otherwise reads stdin).',
    '  --count        Also print the character count (LinkedIn limit 3000).',
    '  --json         Print { text, chars, withinLimit } as JSON.',
    '  --help         Show this help.',
  ].join('\n');
}

function parseArgs(argv) {
  const opts = { text: undefined, count: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    } else if (arg === '--count') {
      opts.count = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--text') {
      opts.text = argv[++i];
    } else if (arg.startsWith('--text=')) {
      opts.text = arg.slice('--text='.length);
    } else if (arg.startsWith('--')) {
      console.error(`Unknown option: ${arg}\n${usage()}`);
      process.exit(2);
    } else {
      opts.text = opts.text ? opts.text + ' ' + arg : arg;
    }
  }
  return opts;
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let md = opts.text;
  if (md === undefined && !process.stdin.isTTY) {
    md = await readStdin();
  }
  if (md === undefined || md.trim() === '') {
    console.error('No Markdown given. Pass --text "..." or pipe text on stdin.\n' + usage());
    process.exit(2);
  }

  const text = formatMarkdown(md);
  const chars = countChars(text);

  if (opts.json) {
    console.log(JSON.stringify({ text, chars, withinLimit: chars <= LINKEDIN_LIMIT }, null, 2));
  } else {
    console.log(text);
    if (opts.count) {
      const status = chars <= LINKEDIN_LIMIT ? 'within' : 'OVER';
      console.log(`\n[${chars} / ${LINKEDIN_LIMIT} chars — ${status} LinkedIn limit]`);
    }
  }
}

main();
