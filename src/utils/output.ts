import { NUL_SEPARATOR } from '../git/constants';

/**
 * Splits NUL-delimited Git output (produced with `-z`) into its records.
 * Git terminates the last record with a NUL too, so the trailing empty entry is dropped.
 */
export function splitNulDelimited(output: string): string[] {
  const records = output.split(NUL_SEPARATOR);

  if (records.length > 0 && records[records.length - 1] === '') {
    records.pop();
  }

  return records;
}

/** Splits newline-delimited output into non-empty lines. */
export function splitLines(output: string): string[] {
  return output.split('\n').filter((line) => line.length > 0);
}

/** Removes the single newline Git appends to one-line outputs, keeping other whitespace intact. */
export function trimTrailingNewline(output: string): string {
  return output.replace(/\r?\n$/, '');
}
