'use strict';

// Convert Markdown to LinkedIn / Threads-safe plain text.
//
// LinkedIn and Threads render plain text only, so Markdown formatting is
// translated into Unicode: **bold** becomes mathematical bold, *italic*
// becomes mathematical italic, links become "text (url)", lists become
// bullet lines, and headings become bold lines. Everything else stays
// readable plain text.

// Mathematical Alphanumeric Symbols (bold / italic) for A-Z, a-z, 0-9.
function buildMap(bold) {
  const map = {};
  const upperBase = bold ? 0x1d400 : 0x1d434;
  const lowerBase = bold ? 0x1d41a : 0x1d44e;
  const digitBase = bold ? 0x1d7ce : null; // italic has no digits; leave as-is
  for (let i = 0; i < 26; i++) {
    map[String.fromCharCode(65 + i)] = String.fromCodePoint(upperBase + i);
    // Italic small h is U+210E (Planck constant), not in the block.
    if (!bold && i === 7) {
      map[String.fromCharCode(97 + i)] = '\u210e';
    } else {
      map[String.fromCharCode(97 + i)] = String.fromCodePoint(lowerBase + i);
    }
  }
  if (digitBase !== null) {
    for (let i = 0; i < 10; i++) {
      map[String(i)] = String.fromCodePoint(digitBase + i);
    }
  }
  return map;
}

const BOLD_MAP = buildMap(true);
const ITALIC_MAP = buildMap(false);

function convertRun(text, map) {
  return Array.from(text).map((ch) => map[ch] ?? ch).join('');
}

function toBold(text) { return convertRun(text, BOLD_MAP); }
function toItalic(text) { return convertRun(text, ITALIC_MAP); }

/**
 * Convert a Markdown string to LinkedIn/Threads-safe plain text.
 * @param {string} md
 * @returns {string}
 */
function formatMarkdown(md) {
  if (typeof md !== 'string') throw new TypeError('input must be a string');
  let out = md.replace(/\r\n/g, '\n');

  // Fenced code blocks: keep the code, drop the fences and language tag.
  out = out.replace(/```[a-zA-Z]*\n([\s\S]*?)```/g, (_m, code) => code.trim());
  // Inline code: keep the text, drop the backticks.
  out = out.replace(/`([^`]+)`/g, '$1');
  // Images: keep the alt text only.
  out = out.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');
  // Links: "text (url)".
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, '$1 ($2)');
  // Bare autolinks: <https://...> -> https://...
  out = out.replace(/<((?:https?:\/\/)[^>]+)>/g, '$1');
  // Headings: bold the heading text, keep it on its own line.
  out = out.replace(/^#{1,6}\s+(.+)$/gm, (_m, text) => toBold(text.trim()));
  // Bold first, then italic (so **...** is not eaten by the italic rule).
  out = out.replace(/\*\*([^*]+)\*\*/g, (_m, text) => toBold(text));
  out = out.replace(/__([^_]+)__/g, (_m, text) => toBold(text));
  out = out.replace(/(?<!\w)\*([^*]+)\*/g, (_m, text) => toItalic(text));
  out = out.replace(/(?<!\w)_([^_]+)_/g, (_m, text) => toItalic(text));
  // Unordered lists: "- " / "* " / "+ " -> "• ". Only spaces/tabs before the
  // marker, so a preceding blank line is never eaten.
  out = out.replace(/^[ \t]*[-*+]\s+/gm, '• ');
  // Ordered lists: keep the number, normalise spacing.
  out = out.replace(/^([ \t]*)(\d+)[.)]\s+/gm, '$1$2. ');
  // Blockquotes: drop the "> " marker.
  out = out.replace(/^>\s?/gm, '');
  // Horizontal rules.
  out = out.replace(/^(\*\*\*|---|___)\s*$/gm, '');
  // Collapse 3+ blank lines into 2 (LinkedIn collapses more anyway).
  out = out.replace(/\n{3,}/g, '\n\n');
  return out.trim();
}

/**
 * Character count of the formatted text (LinkedIn limit is 3,000).
 * @param {string} text
 * @returns {number}
 */
function countChars(text) {
  if (typeof text !== 'string') throw new TypeError('input must be a string');
  return Array.from(text).length;
}

module.exports = { formatMarkdown, countChars, toBold, toItalic };
