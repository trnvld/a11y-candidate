import { css, cx } from 'styled-system/css';
import { Flex } from 'styled-system/jsx';

import { type SessionFilterId, sessionFilters } from '../data/fixtures';

export interface SessionFiltersProps {
  activeFilter: SessionFilterId;
  onFilterChange: (filter: SessionFilterId) => void;
}

const chipClass = css({
  alignItems: 'center',
  bg: 'surface.base',
  borderColor: 'border.primary',
  borderRadius: 'full',
  borderStyle: 'solid',
  borderWidth: 'xs',
  color: 'text.primary',
  cursor: 'pointer',
  display: 'inline-flex',
  h: '10',
  gap: '2',
  px: '4',
  textStyle: 't_small',
  userSelect: 'none',
  _hover: { bg: 'surface.subtle' },
  _focusWithin: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
});

const selectedChipClass = css({
  bg: 'surface.brand',
  borderColor: 'border.brand',
  color: 'text.on_brand',
  _hover: { bg: 'action.brand_hover' },
});

const filterGroupClass = css({
  border: '0',
  m: '0',
  minW: '0',
  p: '0',
});

const legendClass = css({ srOnly: true });

const radioClass = css({
  accentColor: 'graphics.brand',
  flexShrink: '0',
  h: '4',
  w: '4',
});

const selectedRadioClass = css({ accentColor: 'text.on_brand' });

export function SessionFilters({ activeFilter, onFilterChange }: SessionFiltersProps) {
  return (
    <fieldset className={filterGroupClass}>
      <legend className={legendClass}>Filter sessions</legend>
      <Flex direction={{ base: 'column', md: 'row' }} gap="2">
        {sessionFilters.map((filter) => {
          const isSelected = filter.id === activeFilter;

          return (
            <label key={filter.id} className={cx(chipClass, isSelected && selectedChipClass)}>
              <input
                type="radio"
                name="session-filter"
                value={filter.id}
                checked={isSelected}
                onChange={() => onFilterChange(filter.id)}
                className={cx(radioClass, isSelected && selectedRadioClass)}
              />
              {filter.label}
            </label>
          );
        })}
      </Flex>
    </fieldset>
  );
}

SessionFilters.displayName = 'SessionFilters';
