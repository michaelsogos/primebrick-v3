#!/usr/bin/env node
/**
 * shell-lexer — the shared shell tokenizer of the enforcement hooks.
 * Extracted VERBATIM from git-guard.mjs (2027-01-01, enforcement-machinery-map
 * wave) so every exec-scanning hook parses commands exactly the way the shell
 * would: quotes group inside words and are unquoted, heredoc bodies are data
 * lines never scanned, substitutions nest as their own command sequences.
 * Regression contract: git-guard.spec.mjs 19 vectors + machinery-map.spec C7.
 *
 * lexShell(input) returns:
 *   { commands: [ [word, ...], ... ] } — every simple command's words, fully
 *     unquoted; substitution contents contributed as their own commands
 *   null — malformed input (unterminated quote/substitution/heredoc): the
 *     caller falls back to a raw scan — never a new hole, at worst the old
 *     false positive.
 */

export function lexShell(input) {
  const commands = [];
  const stack = []; // {type, depth, saved} — saved = outer ctx for subst/bquote
  let cur = [];
  let word = "";
  let wordActive = false;
  const heredocs = []; // pending {delim, stripTabs}
  let i = 0;
  const n = input.length;

  const endWord = () => {
    if (wordActive) { cur.push(word); word = ""; wordActive = false; }
  };
  const endCommand = () => {
    endWord();
    if (cur.length > 0) commands.push(cur);
    cur = [];
  };
  const top = () => (stack.length ? stack[stack.length - 1] : null);
  const topType = () => (stack.length ? stack[stack.length - 1].type : "live");
  const inShell = () => {
    const t = topType();
    return t === "live" || t === "subst" || t === "bquote";
  };
  const pushSubst = (type) => {
    stack.push({ type, depth: 1, saved: { cur, word, wordActive } });
    cur = [];
    word = "";
    wordActive = false;
  };
  const popSubst = () => {
    const frame = stack.pop();
    endCommand(); // finalize the inner command sequence
    if (frame && frame.saved) {
      cur = frame.saved.cur;
      word = frame.saved.word;
      wordActive = frame.saved.wordActive;
    }
  };

  while (i < n) {
    // ── heredoc bodies have priority at line start, whatever the depth ──
    if (heredocs.length > 0 && input[i] !== undefined && inShell() && (i === 0 || input[i - 1] === "\n")) {
      while (heredocs.length > 0 && i < n) {
        const nl = input.indexOf("\n", i);
        const line = nl === -1 ? input.slice(i) : input.slice(i, nl);
        const { delim, stripTabs } = heredocs[0];
        const cmp = stripTabs ? line.replace(/^\t+/, "") : line;
        if (cmp === delim) heredocs.shift();
        if (nl === -1) { i = n; break; }
        i = nl + 1;
      }
      continue;
    }
    if (i >= n) break;

    const ch = input[i];
    const frame = top();
    const t = topType();

    // ── single-quote frame: everything literal into the word ──
    if (t === "squote") {
      if (ch === "'") stack.pop();
      else word += ch;
      i++;
      continue;
    }

    // ── double-quote frame: literal into the word, but $( and ` nest shell ──
    if (t === "dquote") {
      if (ch === '"') { stack.pop(); i++; continue; }
      if (ch === "\\" && i + 1 < n) { word += input[i + 1]; i += 2; continue; }
      if (ch === "$" && input[i + 1] === "(") {
        word += "";
        pushSubst("subst");
        i += 2;
        continue;
      }
      if (ch === "`") {
        word += "";
        pushSubst("bquote");
        i++;
        continue;
      }
      word += ch;
      i++;
      continue;
    }

    // ── shell frames (live / subst / bquote) ──
    if (ch === "\\") {
      // escape: next char is literal word content — \n is line continuation
      if (i + 1 < n) {
        if (input[i + 1] !== "\n") { word += input[i + 1]; wordActive = true; }
        i += 2;
      } else i++;
      continue;
    }
    if (ch === "'") { stack.push({ type: "squote" }); wordActive = true; i++; continue; }
    if (ch === '"') { stack.push({ type: "dquote" }); wordActive = true; i++; continue; }
    if (ch === "`") {
      if (t === "bquote") {
        popSubst();
      } else {
        word += "";
        wordActive = true;
        pushSubst("bquote");
      }
      i++;
      continue;
    }
    if (ch === "$" && input[i + 1] === "(") {
      word += "";
      wordActive = true;
      pushSubst("subst");
      i += 2;
      continue;
    }
    if (t === "subst" && ch === "(") { frame.depth++; i++; continue; }
    if (t === "subst" && ch === ")") {
      frame.depth--;
      if (frame.depth === 0) popSubst();
      i++;
      continue;
    }

    // heredoc operator — delimiter must follow immediately (POSIX strict;
    // whitespace-tolerant forms misparse as non-heredoc, which fails SAFE:
    // their body lines scan as shell)
    if (ch === "<" && input[i + 1] === "<" && input[i + 2] !== "<") {
      let j = i + 2;
      let stripTabs = false;
      if (input[j] === "-") { stripTabs = true; j++; }
      let raw = "";
      let k = j;
      while (k < n && /[A-Za-z0-9_'"\\]/.test(input[k])) { raw += input[k]; k++; }
      const delim = raw.replace(/['"\\]/g, "");
      if (delim.length > 0) {
        heredocs.push({ delim, stripTabs });
        i = k;
        continue;
      }
      i++;
      continue;
    }

    // comments: # at word start runs to end of line
    if (ch === "#" && !wordActive) {
      const nl = input.indexOf("\n", i);
      if (nl === -1) { i = n; continue; }
      i = nl;
      continue;
    }

    // command separators
    if (ch === ";" || ch === "&" || ch === "|") {
      endCommand();
      i++;
      if ((ch === "&" && input[i] === "&") || (ch === "|" && input[i] === "|")) i++;
      continue;
    }
    if (ch === "\n") {
      endCommand();
      i++;
      continue;
    }
    // subshell parens in live shell separate commands for scanning purposes
    if ((ch === "(" || ch === ")") && t !== "subst") {
      endCommand();
      i++;
      continue;
    }

    // whitespace separates words
    if (ch === " " || ch === "\t" || ch === "\r") {
      endWord();
      i++;
      continue;
    }
    // redirection targets are ordinary words — harmless for scanning
    if (ch === ">" || ch === "<") { i++; continue; }

    word += ch;
    wordActive = true;
    i++;
  }

  // malformed: anything left open means the parse cannot be trusted
  if (stack.length > 0) return null;
  if (heredocs.length > 0) return null;
  endCommand();
  return { commands };
}
