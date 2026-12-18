/** Line-by-line diff data, produced by the Git layer and rendered by the webview. */

export type DiffLineType = 'context' | 'added' | 'deleted' | 'noNewlineAtEof';

export interface DiffLine {
  type: DiffLineType;
  content: string;
  /** Line number in the old file. `null` for added lines and markers. */
  oldLineNumber: number | null;
  /** Line number in the new file. `null` for deleted lines and markers. */
  newLineNumber: number | null;
}

export interface DiffHunk {
  /** The raw `@@ -a,b +c,d @@ ...` header line. */
  header: string;
  lines: DiffLine[];
}

export interface FileDiff {
  /** Path of the file after the change. Matches `ChangedFile.path`. */
  path: string;
  isBinary: boolean;
  /** Empty for binary files and for changes without content (pure renames, mode changes). */
  hunks: DiffHunk[];
}

export type DiffViewMode = 'inline' | 'sideBySide';
