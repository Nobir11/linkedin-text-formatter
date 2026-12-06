'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { formatMarkdown, countChars, toBold, toItalic } = require('../src/index.js');

describe('toBold / toItalic', () => {
  it('converts letters and digits to mathematical bold', () => {
    assert.equal(toBold('Abc 123'), '𝐀𝐛𝐜 𝟏𝟐𝟑');
    assert.equal(toBold('XYZ'), '𝐗𝐘𝐙');
  });

  it('converts letters to mathematical italic (digits stay plain)', () => {
    assert.equal(toItalic('Abc 123'), '𝐴𝑏𝑐 123');
    // italic small h is U+210E (Planck constant)
    assert.equal(toItalic('h'), 'ℎ');
  });

  it('leaves non-letters untouched', () => {
    assert.equal(toBold('!@# '), '!@# ');
  });
});

describe('formatMarkdown', () => {
  it('converts **bold** and *italic*', () => {
    assert.equal(
      formatMarkdown('This is **very bold** and *softly italic*.'),
      'This is 𝐯𝐞𝐫𝐲 𝐛𝐨𝐥𝐝 and 𝑠𝑜𝑓𝑡𝑙𝑦 𝑖𝑡𝑎𝑙𝑖𝑐.'
    );
  });

  it('converts __bold__ and _italic_ too', () => {
    assert.equal(formatMarkdown('__Bold__ and _italic_'), '𝐁𝐨𝐥𝐝 and 𝑖𝑡𝑎𝑙𝑖𝑐');
  });

  it('turns links into text (url)', () => {
    assert.equal(
      formatMarkdown('Read it on [my site](https://nobirstrategy.online).'),
      'Read it on my site (https://nobirstrategy.online).'
    );
  });

  it('keeps image alt text only', () => {
    assert.equal(formatMarkdown('![A chart](chart.png) below.'), 'A chart below.');
  });

  it('bolds headings and converts lists to bullets', () => {
    const input = '# My Hook\n\n- First point\n- Second point\n\n1. Step one\n2. Step two';
    const expected = '𝐌𝐲 𝐇𝐨𝐨𝐤\n\n• First point\n• Second point\n\n1. Step one\n2. Step two';
    assert.equal(formatMarkdown(input), expected);
  });

  it('strips code fences and inline code markers', () => {
    assert.equal(formatMarkdown('Run `npm test` now.'), 'Run npm test now.');
    assert.equal(formatMarkdown('```js\nconst x = 1;\n```'), 'const x = 1;');
  });

  it('strips blockquote markers and horizontal rules', () => {
    assert.equal(formatMarkdown('> A quote\n\n---\n\nDone.'), 'A quote\n\nDone.');
  });

  it('passes plain text and unicode through unchanged', () => {
    const text = 'বেতন আসার ২ দিন পর মানিব্যাগের অবস্থা। 😂';
    assert.equal(formatMarkdown(text), text);
  });

  it('returns empty string for empty input', () => {
    assert.equal(formatMarkdown(''), '');
    assert.equal(formatMarkdown('   \n  '), '');
  });

  it('collapses 3+ blank lines to 2', () => {
    assert.equal(formatMarkdown('A\n\n\n\n\nB'), 'A\n\nB');
  });

  it('throws on non-string input', () => {
    assert.throws(() => formatMarkdown(null), /must be a string/);
  });
});

describe('countChars', () => {
  it('counts code points, not UTF-16 units (emoji = 1)', () => {
    assert.equal(countChars('abc'), 3);
    assert.equal(countChars('😂'), 1);
    assert.equal(countChars('বাংলা'), 5);
  });
});
