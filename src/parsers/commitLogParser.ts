import type { CommitInfo } from '../types/review';
import { COMMIT_FIELD_COUNT, COMMIT_FIELD_SEPARATOR } from '../git/constants';
import { splitNulDelimited } from '../utils/output';

function parseCommitRecord(record: string): CommitInfo {
  const fields = record.split(COMMIT_FIELD_SEPARATOR);

  if (fields.length !== COMMIT_FIELD_COUNT) {
    throw new Error(`Unrecognized commit record: ${JSON.stringify(record)}`);
  }

  const [sha = '', shortSha = '', authorName = '', authoredAt = '', subject = ''] = fields;
  return { sha, shortSha, authorName, authoredAt, subject };
}

/** Parses `git log -z --format=<COMMIT_LOG_FORMAT>` output. */
export function parseCommitLog(output: string): CommitInfo[] {
  return splitNulDelimited(output).map(parseCommitRecord);
}
