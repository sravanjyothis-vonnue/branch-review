import { basename } from 'node:path';
import * as vscode from 'vscode';

import { findRepositoryRoot } from './git';

/**
 * Decides which repository to review.
 * Uses the open workspace folders, and asks the user when more than one repository is open.
 * Returns `undefined` (after telling the user why) when there is nothing to review.
 */
export async function resolveRepositoryRoot(): Promise<string | undefined> {
  const folderPaths = (vscode.workspace.workspaceFolders ?? [])
    .filter((folder) => folder.uri.scheme === 'file')
    .map((folder) => folder.uri.fsPath);

  if (folderPaths.length === 0) {
    void vscode.window.showWarningMessage('Branch Review: open a folder that contains a Git repository first.');
    return undefined;
  }

  const repositoryRoots = await findUniqueRepositoryRoots(folderPaths);

  if (repositoryRoots.length === 0) {
    void vscode.window.showWarningMessage('Branch Review: none of the open folders is a Git repository.');
    return undefined;
  }

  return repositoryRoots.length === 1 ? repositoryRoots[0] : pickRepositoryRoot(repositoryRoots);
}

async function findUniqueRepositoryRoots(folderPaths: readonly string[]): Promise<string[]> {
  const roots = await Promise.all(folderPaths.map((folderPath) => findRepositoryRoot(folderPath)));
  const foundRoots = roots.filter((root): root is string => root !== null);

  return [...new Set(foundRoots)];
}

async function pickRepositoryRoot(repositoryRoots: readonly string[]): Promise<string | undefined> {
  const pickedItem = await vscode.window.showQuickPick(
    repositoryRoots.map((root) => ({ label: basename(root), description: root, root })),
    { placeHolder: 'Select the repository to review' },
  );

  return pickedItem?.root;
}
