import { STATUS_BADGES } from '../constants';
import { h } from '../dom';
import type { DirectoryNode, FileNode, TreeNode } from '../fileTree';
import { describeFilePath } from '../utils/files';
import { highlightText } from '../utils/highlight';

export interface FileTreeProps {
  nodes: readonly TreeNode[];
  terms: readonly string[];
  /** While searching, every folder is shown open so no match is hidden. */
  isFiltering: boolean;
  collapsedDirectories: ReadonlySet<string>;
  activePath: string | null;
  onToggleDirectory(directoryPath: string): void;
  onSelectFile(path: string, index: number): void;
}

function renderDirectory(node: DirectoryNode, props: FileTreeProps): HTMLElement {
  const isExpanded = props.isFiltering || !props.collapsedDirectories.has(node.path);

  return h(
    'li',
    {},
    h(
      'button',
      { className: 'tree-row tree-directory', type: 'button', onclick: () => props.onToggleDirectory(node.path) },
      h('span', { className: 'chevron' }, isExpanded ? '▾' : '▸'),
      h('span', { className: 'tree-name' }, ...highlightText(node.name, props.terms)),
      h('span', { className: 'tree-count muted' }, String(node.fileCount)),
    ),
    isExpanded && h('ul', {}, ...node.children.map((child) => renderNode(child, props))),
  );
}

function renderFile(node: FileNode, props: FileTreeProps): HTMLElement {
  const { file, index } = node.entry;

  return h(
    'li',
    {},
    h(
      'button',
      {
        className: props.activePath === file.path ? 'tree-row tree-file is-active' : 'tree-row tree-file',
        type: 'button',
        title: describeFilePath(file),
        onclick: () => props.onSelectFile(file.path, index),
      },
      h('span', { className: `badge badge-${file.status}` }, STATUS_BADGES[file.status]),
      h('span', { className: 'tree-name' }, ...highlightText(node.name, props.terms)),
    ),
  );
}

function renderNode(node: TreeNode, props: FileTreeProps): HTMLElement {
  return node.kind === 'directory' ? renderDirectory(node, props) : renderFile(node, props);
}

export function renderFileTree(props: FileTreeProps): HTMLElement {
  return h('ul', { className: 'tree' }, ...props.nodes.map((node) => renderNode(node, props)));
}
