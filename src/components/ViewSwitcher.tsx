import { css } from 'styled-system/css';
import type { KeyboardEvent } from 'react';

import { type ViewId, type ViewOption, views } from '../data/fixtures';

export interface ViewSwitcherProps {
  activeView: ViewId;
  onViewChange: (view: ViewId) => void;
}

const tabClass = css({
  alignItems: 'center',
  bg: 'transparent',
  borderWidth: '0',
  borderBottomColor: 'transparent',
  borderBottomStyle: 'solid',
  borderBottomWidth: 'sm',
  color: 'text.primary',
  cursor: 'pointer',
  display: 'inline-flex',
  px: '4',
  py: '2',
  textStyle: 't_small_b',
  _hover: { color: 'text.link_hover' },
  '&[aria-selected=true]': {
    borderBottomColor: 'border.selected',
    color: 'text.selected',
  },
  _focusVisible: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
});

export function ViewSwitcher({ activeView, onViewChange }: ViewSwitcherProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | undefined;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % views.length;
        break;
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + views.length) % views.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = views.length - 1;
        break;
      default:
        return;
    }

    const nextView = views[nextIndex];
    if (nextView === undefined) {
      return;
    }

    event.preventDefault();
    onViewChange(nextView.id);
    event.currentTarget
      .closest('[role="tablist"]')
      ?.querySelector<HTMLButtonElement>(`#view-tab-${nextView.id}`)
      ?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Views"
      aria-orientation="horizontal"
      className={css({
        borderBottomColor: 'border.secondary',
        borderBottomStyle: 'solid',
        borderBottomWidth: 'xs',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '2',
      })}
    >
      {views.map((view: ViewOption, index) => {
        const isSelected = view.id === activeView;

        return (
          <button
            key={view.id}
            id={`view-tab-${view.id}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={`view-panel-${view.id}`}
            tabIndex={isSelected ? 0 : -1}
            className={tabClass}
            onClick={() => onViewChange(view.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {view.label}
          </button>
        );
      })}
    </div>
  );
}

ViewSwitcher.displayName = 'ViewSwitcher';
