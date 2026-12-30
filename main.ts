// Reverse the lines of a text file, byte for byte.
//
// Usage (brief):  node main.ts <input-file>   -> result on standard output
// Grader mode:    node main.ts                -> reads the only file in
//   $MAKEFUN_INPUT_DIR (or /input) and writes the answer with the same
//   name to $MAKEFUN_OUTPUT_DIR (or /output).
//
// Rules honoured here:
//  * Only U+000A (byte 0x0A) ends a line. A carriage return, a byte-order
//    mark, control characters, NUL and every other byte belong to their
//    line and are copied back unchanged.
//  * A newline at the end of the file ends the last line; no extra empty
//    line follows it. A last line without a newline still gets one in
//    the output. An empty input produces an empty output (the output
//    file is still written).
//  * Everything is done on raw bytes: the input is never decoded to
//    text, so no character can be split, normalised or dropped, and a
//    leading U+FEFF stays part of the first line.
//  * One pass collects the start offset of every line, then the answer
//    is built into a single pre-sized Buffer and written with one
//    synchronous write, so the work is linear in the file size even
//    for 1,000,000 lines (no unshift, no per-line allocation, no
//    per-line write, no recursion).

import { readdirSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

function reverseLines(input) {
  const n = input.length;
  if (n === 0) {
    return Buffer.alloc(0);
  }

  // Start offset of every line. A file ending in LF contributes no
  // extra line after it: the loop stops as soon as pos reaches n.
  const starts = [];
  let pos = 0;
  while (pos < n) {
    starts.push(pos);
    const nl = input.indexOf(LF, pos);
    if (nl === -1) {
      break;
    }
    pos = nl + 1;
  }

  const endsWithLf = input[n - 1] === LF;
  const lineCount = starts.length;
  // Every line contributes its bytes plus one LF. The input already
  // holds one LF per line except when the last line has none, so the
  // answer is exactly as long as the input, or one byte longer.
  const out = Buffer.allocUnsafe(n + (endsWithLf ? 0 : 1));
  let outPos = 0;

  for (let i = lineCount - 1; i >= 0; i--) {
    const start = starts[i];
    let end;
    if (i + 1 < lineCount) {
      // The next line starts just after this line's newline.
      end = starts[i + 1] - 1;
    } else if (endsWithLf) {
      end = n - 1;
    } else {
      end = n;
    }
    out.set(input.subarray(start, end), outPos);
    outPos += end - start;
    out[outPos] = LF;
    outPos += 1;
  }

  return out;
}

function main() {
  const argPath = process.argv[2];
  if (argPath !== undefined) {
    const input = readFileSync(argPath);
    const output = reverseLines(input);
    // A single write call may write only part of a large buffer, so
    // keep writing until every byte has gone out.
    let written = 0;
    while (written < output.length) {
      written += writeSync(1, output, written, output.length - written);
    }
    return;
  }

  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir);
  if (names.length === 0) {
    throw new Error("no input file in " + inputDir);
  }
  const name = names[0];
  const input = readFileSync(join(inputDir, name));
  const output = reverseLines(input);
  writeFileSync(join(outputDir, name), output);
}

main();
