/** Public surface of the Git layer. The rest of the extension imports from here only. */
export { listBranches, listRemoteNames } from './branch';
export { getBranchCommits, getCommitChangedFiles } from './commits';
export { compareBranches } from './comparison';
export { getBranchFileDiffs } from './fileDiffs';
export { ComparisonError, GitCommandError } from './gitError';
export type { ComparisonErrorCode, GitErrorCode } from './gitError';
export { findRepositoryRoot, getHeadState, isShallowRepository } from './repository';
export { getWorkingTreeStatus } from './workingTree';
