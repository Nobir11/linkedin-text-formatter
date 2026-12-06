# linkedin-text-formatter

Convert Markdown to LinkedIn / Threads-safe plain text. LinkedIn and Threads
don't render Markdown, so formatting is translated into Unicode: **bold**
becomes mathematical bold (𝐛𝐨𝐥𝐝), *italic* becomes mathematical italic
(𝑖𝑡𝑎𝑙𝑖𝑐), links become `text (url)`, lists become bullet lines, and headings
become bold lines.

## Install

```sh
npm install -g linkedin-text-formatter
# or use it locally
npm install
```

## Library

```js
const { formatMarkdown, countChars } = require('linkedin-text-formatter');

formatMarkdown('# My Hook\n\nThis is **bold** and *italic*. See [my site](https://nobirstrategy.online).');
// '𝐌𝐲 𝐇𝐨𝐨𝐤\n\nThis is 𝐛𝐨𝐥𝐝 and 𝑖𝑡𝑎𝑙𝑖𝑐. See my site (https://nobirstrategy.online).'

countChars('Hello 😂'); // 7 — emoji count as one character
```

## CLI

```sh
# From an argument
linkedin-text-formatter --text "# My Hook

This is **bold** and *italic*."

# From stdin, with a character count (LinkedIn limit is 3000)
cat draft.md | linkedin-text-formatter --count

# JSON output
linkedin-text-formatter --json --text "Hello **world**"
```

Example:

```sh
$ linkedin-text-formatter --count --text "## The system

Most founders **post and hope**. I build a system."
𝐓𝐡𝐞 𝐬𝐲𝐬𝐭𝐞𝐦

Most founders 𝐩𝐨𝐬𝐭 𝐚𝐧𝐝 𝐡𝐨𝐩𝐞. I build a system.

[77 / 3000 chars — within LinkedIn limit]
```

## What gets converted

| Markdown | Output |
| -------- | ------ |
| `**bold**` / `__bold__` | 𝐛𝐨𝐥𝐝 |
| `*italic*` / `_italic_` | 𝑖𝑡𝑎𝑙𝑖𝑐 |
| `# Heading` | 𝐇𝐞𝐚𝐝𝐢𝐧𝐠 |
| `[text](url)` | `text (url)` |
| `![alt](img)` | `alt` |
| `` `code` `` / fenced blocks | plain code text |
| `- item` | `• item` |
| `> quote` | `quote` |

## License

MIT — see [LICENSE](LICENSE).
