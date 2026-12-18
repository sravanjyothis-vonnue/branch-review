import type { Child } from '../dom';
import type { ViewState } from '../state';
import { renderBanner } from './banner';

/** Errors and warnings shown between the top bar and the content. */
export function buildNotices(state: ViewState): Child[] {
  const { errorMessage, comparison } = state;

  return [
    errorMessage !== null ? renderBanner('error', errorMessage) : null,
    comparison !== null && comparison.mergeBaseSha === null &&
      renderBanner('warning', 'These branches share no common history, so no file changes can be shown.'),
    comparison !== null && comparison.aheadBehind.behind > 0 &&
      renderBanner('warning', `The base branch has ${comparison.aheadBehind.behind} commit(s) that this branch does not include.`),
    comparison?.isShallowRepository === true &&
      renderBanner('warning', 'This is a shallow clone. History may be incomplete.'),
  ];
}
