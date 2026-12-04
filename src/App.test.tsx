import '@testing-library/jest-dom/vitest';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('Championship Day', () => {
  it('renders the page heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Championship Day' })).toBeInTheDocument();
  });

  it('shows every heat on the schedule', () => {
    render(<App />);

    expect(screen.getByText('Heat 1')).toBeInTheDocument();
    expect(screen.getByText('Heat 2')).toBeInTheDocument();
    expect(screen.getByText('Heat 3')).toBeInTheDocument();
  });

  it('shows finished sessions when Finished is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'Finished' }));

    expect(screen.getByText('Heat 2')).toBeInTheDocument();
    expect(screen.queryByText('Heat 1')).not.toBeInTheDocument();
  });

  it('selects exactly one session filter with the keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    const liveFilter = screen.getByRole('radio', { name: 'Live only' });
    const allFilter = screen.getByRole('radio', { name: 'All sessions' });
    const finishedFilter = screen.getByRole('radio', { name: 'Finished' });

    expect(allFilter).toBeChecked();

    for (let index = 0; index < 20 && document.activeElement !== allFilter; index += 1) {
      await user.tab();
    }
    expect(allFilter).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(liveFilter).toBeChecked();
    expect(allFilter).not.toBeChecked();
    expect(finishedFilter).not.toBeChecked();

    await user.keyboard('{ArrowRight}');
    expect(allFilter).toBeChecked();
    expect(liveFilter).not.toBeChecked();
    expect(finishedFilter).not.toBeChecked();
  });

  it('shows an athlete when Results is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Results' }));

    expect(screen.getByText('Lena Berg')).toBeInTheDocument();
  });

  it('connects each view tab to its panel and supports keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    const scheduleTab = screen.getByRole('tab', { name: 'Schedule' });
    const resultsTab = screen.getByRole('tab', { name: 'Results' });
    const medalsTab = screen.getByRole('tab', { name: 'Medals' });
    const tabs = [scheduleTab, resultsTab, medalsTab];

    for (const tab of tabs) {
      const panelId = tab.getAttribute('aria-controls');
      expect(panelId).not.toBeNull();
      if (panelId === null) {
        throw new Error('Expected each view tab to control a panel');
      }
      const panel = document.getElementById(panelId);
      expect(panel).not.toBeNull();
      expect(panel).toHaveAttribute('role', 'tabpanel');
      expect(panel).toHaveAttribute('aria-labelledby', tab.id);
    }

    expect(scheduleTab).toHaveAttribute('aria-selected', 'true');
    expect(scheduleTab).toHaveAttribute('tabindex', '0');
    expect(resultsTab).toHaveAttribute('tabindex', '-1');
    expect(document.getElementById('view-panel-schedule')).not.toHaveAttribute('hidden');

    scheduleTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(resultsTab).toHaveFocus();
    expect(resultsTab).toHaveAttribute('aria-selected', 'true');
    expect(document.getElementById('view-panel-results')).not.toHaveAttribute('hidden');

    await user.keyboard('{ArrowLeft}');
    expect(scheduleTab).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(resultsTab).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(medalsTab).toHaveFocus();
    expect(
      screen.getByText('Medal ceremonies are published after the final heat.'),
    ).toBeVisible();

    await user.keyboard('{ArrowRight}');
    expect(scheduleTab).toHaveFocus();

    await user.keyboard('{End}');
    expect(medalsTab).toHaveFocus();
    await user.keyboard('{Home}');
    expect(scheduleTab).toHaveFocus();
  });

  it('exposes result statuses and a header for the athlete column', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Results' }));

    const table = screen.getByRole('table', { name: 'Heat results' });
    expect(within(table).getByRole('columnheader', { name: 'Athlete' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Lena Berg/ })).toHaveTextContent('Qualified');
    expect(within(table).getByRole('row', { name: /Sofia Rossi/ })).toHaveTextContent(
      'Eliminated',
    );
  });

  it('makes the horizontally scrollable results table a named keyboard stop', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Results' }));

    const region = screen.getByRole('region', { name: 'Heat results' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toContainElement(screen.getByRole('table', { name: 'Heat results' }));

    await user.tab();
    expect(region).toHaveFocus();
  });

  it('exposes distinct sort labels and the current sort direction', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Results' }));

    const table = screen.getByRole('table', { name: 'Heat results' });
    const rankHeader = within(table).getByRole('columnheader', { name: 'Rank' });
    const bibHeader = within(table).getByRole('columnheader', { name: 'Bib' });
    expect(screen.getByRole('button', { name: 'Sort by Rank' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sort by Bib' })).toBeInTheDocument();
    expect(rankHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(bibHeader).not.toHaveAttribute('aria-sort');

    await user.click(screen.getByRole('button', { name: 'Sort by Rank' }));
    expect(rankHeader).toHaveAttribute('aria-sort', 'descending');

    await user.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(rankHeader).not.toHaveAttribute('aria-sort');
    expect(bibHeader).toHaveAttribute('aria-sort', 'descending');
    expect(
      [...table.querySelectorAll('tbody tr')].map(
        (row) => row.querySelector('td:nth-child(3)')?.textContent,
      ),
    ).toEqual(['Hana Novak', 'Maya Chen', 'Lena Berg', 'Sofia Rossi']);

    await user.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(bibHeader).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows the medal ceremonies note when Medals is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Medals' }));

    expect(
      screen.getByText('Medal ceremonies are published after the final heat.'),
    ).toBeInTheDocument();
  });

  it('shows the heat detail when Details is activated', async () => {
    const user = userEvent.setup();
    render(<App />);

    const [heatOneDetails] = screen.getAllByRole('button', { name: 'Details' });
    if (heatOneDetails === undefined) {
      throw new Error('Expected a Details control');
    }

    await user.click(heatOneDetails);

    expect(screen.getByText('First run starts at 10:15.')).toBeInTheDocument();
  });

  it('opens and closes alert preferences', async () => {
    const user = userEvent.setup();
    render(<App />);

    const manageAlertsButton = screen.getByRole('button', { name: 'Manage alerts' });
    await user.click(manageAlertsButton);
    expect(screen.getByText('Heat changes')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Heat changes')).not.toBeInTheDocument();
    expect(manageAlertsButton).toHaveFocus();
  });

  it('names the modal, contains keyboard focus, and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const manageAlertsButton = screen.getByRole('button', { name: 'Manage alerts' });
    await user.click(manageAlertsButton);

    const dialog = screen.getByRole('dialog', { name: 'Alert preferences' });
    const heatChanges = screen.getByRole('checkbox', { name: 'Heat changes' });
    const medalCeremonies = screen.getByRole('checkbox', { name: 'Medal ceremonies' });
    const closeButton = screen.getByRole('button', { name: 'Close' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(heatChanges).toHaveFocus();

    await user.tab();
    expect(medalCeremonies).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();
    await user.tab();
    expect(heatChanges).toHaveFocus();
    await user.tab({ shift: true });
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(manageAlertsButton).toHaveFocus();
  });

  it('exposes the star toggle name and pressed state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const favoriteButton = screen.getByRole('button', { name: 'Favorite' });
    expect(favoriteButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(favoriteButton);
    expect(favoriteButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('provides an accessible text alternative for the event banner', () => {
    render(<App />);

    expect(
      screen.getByRole('img', {
        name: 'Alpine skiing. Course: 58 gates, 180 m vertical drop.',
      }),
    ).toBeInTheDocument();
  });

  it('shows a confirmation when the share control is used', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(screen.getByText('Link copied')).toBeInTheDocument();
  });
});
