import { DiffHunk, DiffLine, FileDiff } from "../types/diff";
import { ChangedFile } from "../types/review";

const SECTION_PREFIX = 'diff --git ';
const NEW_SIDE_SEPARATOR = ' b/';
const HUNK_HEADER_PATTERN = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const BINARY_MARKERS = ['Binary files ', 'GIT binary patch'] as const;

interface LineCursor {
  oldLineNumber: number;
  newLineNumber: number;
}

function splitDiffLines(output: string): string[] {
  const lines = output.split('\n');

  if (lines.at(-1) === '') {
    lines.pop();
  }

  return lines;
}

/**
 * Works out which file a `diff --git a/<old> b/<new>` header belongs to.
 * Paths may contain spaces, so we first look for an exact match among the files we already know about.
 */
function resolveSectionPath(header: string, knownFiles: readonly ChangedFile[]): string {
  const knownFile = knownFiles.find((file) => header === `a/${file.oldPath ?? file.path} b/${file.path}`);

  if (knownFile !== undefined) {
    return knownFile.path;
  }

  const separatorIndex = header.lastIndexOf(NEW_SIDE_SEPARATOR);
  const newSidePath = separatorIndex === -1 ? header : header.slice(separatorIndex + NEW_SIDE_SEPARATOR.length);

  return newSidePath.replace(/^"|"$/g, '');
}

/** Converts one hunk body line (`+`, `-`, ` ` or `\`) and advances the line counters. */
function createDiffLine(line: string, cursor: LineCursor): DiffLine {
  const content = line.slice(1);

  switch (line.charAt(0)) {
    case '+':
      return { type: 'added', content, oldLineNumber: null, newLineNumber: cursor.newLineNumber++ };
    case '-':
      return { type: 'deleted', content, oldLineNumber: cursor.oldLineNumber++, newLineNumber: null };
    case '\\':
      return { type: 'noNewlineAtEof', content: line, oldLineNumber: null, newLineNumber: null };
    default:
      return {
        type: 'context',
        content,
        oldLineNumber: cursor.oldLineNumber++,
        newLineNumber: cursor.newLineNumber++,
      };
  }
}

/**
 * Parses the output of `git diff` (unified format) into one {@link FileDiff} per file.
 *
 * A content line can never start with `diff --git` or `@@` because every body line
 * carries a one-character prefix, so splitting on those markers is safe.
 */
export function parseUnifiedDiff(output: string, knownFiles: readonly ChangedFile[]): FileDiff[] {
  const diffs: FileDiff[] = [];
  const cursor: LineCursor = { oldLineNumber: 0, newLineNumber: 0 };
  let currentDiff: FileDiff | null = null;
  let currentHunk: DiffHunk | null = null;

  for (const rawLine of splitDiffLines(output)) {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;

    if (line.startsWith(SECTION_PREFIX)) {
      currentDiff = {
        path: resolveSectionPath(line.slice(SECTION_PREFIX.length), knownFiles),
        isBinary: false,
        hunks: [],
      };
      diffs.push(currentDiff);
      currentHunk = null;
      continue;
    }

    if (currentDiff === null) {
      continue;
    }

    const hunkMatch = HUNK_HEADER_PATTERN.exec(line);

    if (hunkMatch !== null) {
      const [, oldStart = '0', newStart = '0'] = hunkMatch;
      cursor.oldLineNumber = Number(oldStart);
      cursor.newLineNumber = Number(newStart);
      currentHunk = { header: line, lines: [] };
      currentDiff.hunks.push(currentHunk);
      continue;
    }

    if (currentHunk !== null) {
      currentHunk.lines.push(createDiffLine(line, cursor));
    } else if (BINARY_MARKERS.some((marker) => line.startsWith(marker))) {
      currentDiff.isBinary = true;
    }
  }

  return diffs;
}
