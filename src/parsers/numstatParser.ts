import { splitNulDelimited } from '../utils/output';
import { createTokenReader } from '../utils/tokenReader';

export interface NumstatEntry {
  path: string;
  /** `null` for binary files. */
  additions: number | null;
  deletions: number | null;
  isBinary: boolean;
}

const BINARY_MARKER = '-';
const NUMSTAT_RECORD_PATTERN = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/;

/**
 * Parses `git diff --numstat -z` output.
 *
 * Normal records are `added\tdeleted\tpath\0`. For renames the inline path is empty
 * and the old and new paths follow as separate NUL-terminated tokens.
 */
export function parseNumstat(output: string): NumstatEntry[] {
  const reader = createTokenReader(splitNulDelimited(output));
  const entries: NumstatEntry[] = [];

  while (reader.hasMore()) {
    const record = reader.next();
    const match = NUMSTAT_RECORD_PATTERN.exec(record);

    if (match === null) {
      throw new Error(`Unrecognized numstat record: ${JSON.stringify(record)}`);
    }

    const [, addedText = '', deletedText = '', inlinePath = ''] = match;
    const isRename = inlinePath === '';

    if (isRename) {
      reader.next(); // Old path. The new path is what identifies the file.
    }

    const isBinary = addedText === BINARY_MARKER;

    entries.push({
      path: isRename ? reader.next() : inlinePath,
      additions: isBinary ? null : Number(addedText),
      deletions: isBinary ? null : Number(deletedText),
      isBinary,
    });
  }

  return entries;
}
