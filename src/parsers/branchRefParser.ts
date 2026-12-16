import type { BranchRef } from '../types/review';
import {
  LOCAL_BRANCH_REF_PREFIX,
  REMOTE_BRANCH_REF_PREFIX,
  REMOTE_HEAD_NAME,
} from '../git/constants';
import { splitLines } from '../utils/output';

/**
 * Finds which remote a ref like `team/fork/dev` belongs to.
 * Branch names may contain slashes, and so may remote names, so we match against the
 * configured remotes (longest first) instead of splitting on the first slash.
 * Refs left behind by a removed remote fall back to the first path segment.
 */
function findRemoteName(remoteRelativeRef: string, remoteNamesLongestFirst: readonly string[]): string | null {
  const configuredRemote = remoteNamesLongestFirst.find((remoteName) =>
    remoteRelativeRef.startsWith(`${remoteName}/`),
  );

  if (configuredRemote !== undefined) {
    return configuredRemote;
  }

  const firstSlashIndex = remoteRelativeRef.indexOf('/');
  return firstSlashIndex === -1 ? null : remoteRelativeRef.slice(0, firstSlashIndex);
}

function parseBranchRef(fullRef: string, remoteNamesLongestFirst: readonly string[]): BranchRef | null {
  if (fullRef.startsWith(LOCAL_BRANCH_REF_PREFIX)) {
    return {
      name: fullRef.slice(LOCAL_BRANCH_REF_PREFIX.length),
      fullRef,
      kind: 'local',
      remoteName: null,
    };
  }

  if (!fullRef.startsWith(REMOTE_BRANCH_REF_PREFIX)) {
    return null;
  }

  const remoteRelativeRef = fullRef.slice(REMOTE_BRANCH_REF_PREFIX.length);
  const remoteName = findRemoteName(remoteRelativeRef, remoteNamesLongestFirst);

  if (remoteName === null || remoteRelativeRef === `${remoteName}/${REMOTE_HEAD_NAME}`) {
    return null;
  }

  return { name: remoteRelativeRef, fullRef, kind: 'remote', remoteName };
}

/** Parses `git for-each-ref --format=%(refname)` output into local and remote-tracking branches. */
export function parseBranchRefs(output: string, remoteNames: readonly string[]): BranchRef[] {
  const remoteNamesLongestFirst = [...remoteNames].sort((a, b) => b.length - a.length);

  return splitLines(output).flatMap((fullRef) => {
    const branch = parseBranchRef(fullRef, remoteNamesLongestFirst);
    return branch === null ? [] : [branch];
  });
}
