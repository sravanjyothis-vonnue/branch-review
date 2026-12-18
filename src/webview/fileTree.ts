import type { ChangedFile } from '../types/review';

/** A changed file together with its position in the full list (used to find its diff block). */
export interface IndexedFile {
  file: ChangedFile;
  index: number;
}

export interface FileNode {
  kind: 'file';
  name: string;
  entry: IndexedFile;
}

export interface DirectoryNode {
  kind: 'directory';
  /** May contain slashes when single-child folders are merged, e.g. `src/webview`. */
  name: string;
  /** Full path of the deepest folder this node represents. Used as its identity. */
  path: string;
  children: TreeNode[];
  fileCount: number;
}

export type TreeNode = DirectoryNode | FileNode;

interface MutableDirectory {
  name: string;
  path: string;
  directories: Map<string, MutableDirectory>;
  files: FileNode[];
}

function createDirectory(name: string, path: string): MutableDirectory {
  return { name, path, directories: new Map(), files: [] };
}

function getOrCreateChild(parent: MutableDirectory, name: string): MutableDirectory {
  const existing = parent.directories.get(name);

  if (existing !== undefined) {
    return existing;
  }

  const child = createDirectory(name, parent.path === '' ? name : `${parent.path}/${name}`);
  parent.directories.set(name, child);
  return child;
}

function byName(a: TreeNode, b: TreeNode): number {
  return a.name.localeCompare(b.name);
}

function countFiles(nodes: readonly TreeNode[]): number {
  return nodes.reduce((total, node) => total + (node.kind === 'file' ? 1 : node.fileCount), 0);
}

/** Merges a folder that only contains one folder into it, so `a` > `b` > `c` shows as `a/b/c`. */
function compactSingleChildChain(node: DirectoryNode): DirectoryNode {
  const [onlyChild] = node.children;

  if (node.children.length === 1 && onlyChild?.kind === 'directory') {
    return { ...onlyChild, name: `${node.name}/${onlyChild.name}` };
  }

  return node;
}

function toNodes(directory: MutableDirectory): TreeNode[] {
  const directoryNodes = [...directory.directories.values()].map(toDirectoryNode).sort(byName);
  const fileNodes = [...directory.files].sort(byName);

  return [...directoryNodes, ...fileNodes];
}

function toDirectoryNode(directory: MutableDirectory): DirectoryNode {
  const children = toNodes(directory);

  return compactSingleChildChain({
    kind: 'directory',
    name: directory.name,
    path: directory.path,
    children,
    fileCount: countFiles(children),
  });
}

/** Groups files by folder. Folders come first, everything sorted by name. */
export function buildFileTree(entries: readonly IndexedFile[]): TreeNode[] {
  const root = createDirectory('', '');

  for (const entry of entries) {
    const segments = entry.file.path.split('/');
    const fileName = segments.pop() ?? entry.file.path;
    const directory = segments.reduce(getOrCreateChild, root);

    directory.files.push({ kind: 'file', name: fileName, entry });
  }

  return toNodes(root);
}
