# Reverse the Lines of a File

![make.fun badge](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/masaji129980-crypto/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c-entry/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/masaji129980-crypto/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c-entry/reward.svg)

[make.fun bounty](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

## What it does

`main.ts` is a Node 22 program that reads a text file and writes the same
text with its lines in reverse order, keeping every byte of every line
exactly as it was.

```sh
node main.ts <input-file>   # result goes to standard output
```

When run with no argument (as the make.fun grader does), it reads the only
file in `$MAKEFUN_INPUT_DIR` (or `/input`) and writes the answer with the
same name to `$MAKEFUN_OUTPUT_DIR` (or `/output`).

## How it works

Everything is done on raw bytes — the input is never decoded to text:

- Only the byte `0x0A` (LF, U+000A) ends a line. A carriage return, a
  byte-order mark, control characters, NUL and every other byte belong to
  their line and are copied back unchanged, so CRLF content, U+FEFF at the
  start of the file and characters outside the basic plane all survive.
- A newline at the end of the file ends the last line; no extra empty line
  follows it. A last line without a newline still gets one in the output.
  An empty input produces an empty output (the output file is still
  written).
- One pass collects the start offset of every line, then the answer is
  built into a single pre-sized Buffer and written with one synchronous
  write, so the work stays linear in the file size even for 1,000,000
  lines and 10,000,000 bytes — no `unshift`, no per-line allocation, no
  per-line write and no recursion.

## Verification

Tested locally against all 16 public examples shipped in the kit
(`examples/input/` vs `examples/reference/`): all 16 match byte for byte,
including `p2-largest` (10,000,000 bytes, 1,000,000 lines, ~0.8 s) and
`p3-empty-lines` (999,996 empty lines in a row, ~0.6 s). Extra edge cases
checked by hand: empty file, a single LF, two LFs, `a` followed by an
empty line, CRLF content with and without a trailing newline, a leading
byte-order mark, and a NUL inside a line.

## License

MIT — see `LICENSE`.
