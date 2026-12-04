import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AlertsModal } from './components/AlertsModal';
import { ResultsTable } from './components/ResultsTable';
import { ScheduleList } from './components/ScheduleList';
import { SessionFilters } from './components/SessionFilters';
import { SiteHeader } from './components/SiteHeader';
import { ViewSwitcher } from './components/ViewSwitcher';
import { copy, filterSessions, type SessionFilterId, sessions, type ViewId } from './data/fixtures';

export function App() {
  const [activeView, setActiveView] = useState<ViewId>('schedule');
  const [activeFilter, setActiveFilter] = useState<SessionFilterId>('all');
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const manageAlertsButtonRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreAlertsFocus = useRef(false);

  const handleCloseAlerts = useCallback(() => {
    shouldRestoreAlertsFocus.current = true;
    setIsAlertsOpen(false);
  }, []);

  useEffect(() => {
    if (!isAlertsOpen && shouldRestoreAlertsFocus.current) {
      shouldRestoreAlertsFocus.current = false;
      manageAlertsButtonRef.current?.focus();
    }
  }, [isAlertsOpen]);

  const visibleSessions = filterSessions(sessions, activeFilter);

  return (
    <main
      className={css({
        color: 'text.primary',
        maxW: { md: '48rem' },
        mx: 'auto',
        px: { base: '4', md: '8' },
        py: { base: '6', md: '8' },
        w: 'full',
      })}
    >
      <Stack gap="6">
        <SiteHeader
          manageAlertsButtonRef={manageAlertsButtonRef}
          onManageAlerts={() => setIsAlertsOpen(true)}
        />
        {isAlertsOpen && <AlertsModal onClose={handleCloseAlerts} />}
        <ViewSwitcher activeView={activeView} onViewChange={setActiveView} />
        <section
          id="view-panel-schedule"
          role="tabpanel"
          aria-labelledby="view-tab-schedule"
          hidden={activeView !== 'schedule'}
          className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}
        >
          {activeView === 'schedule' && (
            <>
              <SessionFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />
              <ScheduleList sessions={visibleSessions} />
            </>
          )}
        </section>
        <section
          id="view-panel-results"
          role="tabpanel"
          aria-labelledby="view-tab-results"
          hidden={activeView !== 'results'}
        >
          {activeView === 'results' && <ResultsTable />}
        </section>
        <section
          id="view-panel-medals"
          role="tabpanel"
          aria-labelledby="view-tab-medals"
          hidden={activeView !== 'medals'}
          tabIndex={activeView === 'medals' ? 0 : undefined}
        >
          {activeView === 'medals' && (
            <p className={css({ color: 'text.primary', textStyle: 't_medium' })}>{copy.medals}</p>
          )}
        </section>
      </Stack>
    </main>
  );
}

App.displayName = 'App';
