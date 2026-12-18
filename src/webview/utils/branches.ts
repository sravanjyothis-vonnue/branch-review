import type { RepositoryInfo } from '../../types/messages';
import type { BranchRef, HeadState } from '../../types/review';
import { SHORT_SHA_LENGTH } from '../constants';
import { filterByTerms, parseSearchTerms } from '../search';

export function describeHead(head: HeadState): string {
  switch (head.kind) {
    case 'branch':
      return head.branchName;
    case 'detached':
      return `Detached HEAD (${head.commitSha.slice(0, SHORT_SHA_LENGTH)})`;
    case 'unborn':
      return `${head.branchName} (no commits yet)`;
  }
}

/** Comparing a branch with itself is pointless, so the current branch is not offered as a base. */
function isCurrentBranch(branch: BranchRef, head: HeadState): boolean {
  return head.kind !== 'detached' && branch.kind === 'local' && branch.name === head.branchName;
}

export function findBranch(repository: RepositoryInfo | null, fullRef: string | null): BranchRef | undefined {
  return repository?.branches.find((branch) => branch.fullRef === fullRef);
}

/** Prefix matches first, then the rest. Keeps the original order within each group. */
function rankByPrefix(branches: BranchRef[], terms: readonly string[]): BranchRef[] {
  const firstTerm = terms[0];

  if (firstTerm === undefined) {
    return branches;
  }

  const startsWithTerm = (branch: BranchRef): boolean => branch.name.toLowerCase().startsWith(firstTerm);
  return [...branches.filter(startsWithTerm), ...branches.filter((branch) => !startsWithTerm(branch))];
}

/**
 * Base branches matching `query`, in the order the picker shows them:
 * local branches first, then remote ones.
 */
export function getVisibleBaseOptions(repository: RepositoryInfo | null, query: string): BranchRef[] {
  if (repository === null) {
    return [];
  }

  const terms = parseSearchTerms(query);
  const matchingBranches = filterByTerms(
    repository.branches.filter((branch) => !isCurrentBranch(branch, repository.head)),
    terms,
    (branch) => branch.name,
  );

  return [
    ...rankByPrefix(matchingBranches.filter((branch) => branch.kind === 'local'), terms),
    ...rankByPrefix(matchingBranches.filter((branch) => branch.kind === 'remote'), terms),
  ];
}
