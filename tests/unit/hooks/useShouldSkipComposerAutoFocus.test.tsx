import {act, renderHook} from '@testing-library/react-native';

import {SearchResultsContext} from '@components/Search/SearchContext';

import useShouldSkipComposerAutoFocus from '@pages/inbox/report/ReportActionCompose/useShouldSkipComposerAutoFocus';

import CONST from '@src/CONST';
import ONYXKEYS from '@src/ONYXKEYS';
import SCREENS from '@src/SCREENS';
import type {Report} from '@src/types/onyx';

import {NavigationRouteContext} from '@react-navigation/native';
import React from 'react';
import Onyx from 'react-native-onyx';

import waitForBatchedUpdates from '../../utils/waitForBatchedUpdates';

jest.mock('@libs/getPlatform', () => ({
    __esModule: true,
    default: () => 'web',
}));

const oneExpenseReport = {reportID: '1', type: CONST.REPORT.TYPE.EXPENSE, transactionCount: 1} as Report;
const chatReport = {reportID: '2', type: CONST.REPORT.TYPE.CHAT} as Report;

function renderOnScreen(screenName: string, report: Report, sortedReportIDs: string[] = []) {
    const route = {key: 'route', name: screenName, params: undefined};
    function Wrapper({children}: React.PropsWithChildren) {
        const context = React.use(SearchResultsContext);
        const results = React.useMemo(() => ({...context, sortedReportIDs}), [context]);
        return (
            <NavigationRouteContext.Provider value={route}>
                <SearchResultsContext.Provider value={results}>{children}</SearchResultsContext.Provider>
            </NavigationRouteContext.Provider>
        );
    }

    return renderHook(() => useShouldSkipComposerAutoFocus(report), {wrapper: Wrapper});
}

describe('useShouldSkipComposerAutoFocus', () => {
    beforeAll(() => {
        Onyx.init({keys: ONYXKEYS});
    });

    beforeEach(async () => {
        await Onyx.set(ONYXKEYS.TRANSACTION_THREAD_NAVIGATION_TRANSACTION_IDS, ['t1', 't2']);
        await waitForBatchedUpdates();
    });

    afterEach(async () => {
        await act(async () => {
            await Onyx.clear();
        });
    });

    it('skips auto-focus for an expense in the RHP when the arrow keys can move to another expense', () => {
        // Given a one-expense report opened in the RHP from a list with other expenses
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_REPORT, oneExpenseReport);

        // Then the composer stays unfocused so the arrow keys move between expenses
        expect(result.current).toBe(true);
    });

    it('keeps auto-focus when the expense is open in the central pane', () => {
        // Given the same expense opened in the central Report screen, where the arrow keys don't move between expenses
        const {result} = renderOnScreen(SCREENS.REPORT, oneExpenseReport);

        // Then the composer auto-focuses as usual
        expect(result.current).toBe(false);
    });

    it('keeps auto-focus when there is no other expense to move to', async () => {
        // Given the expense list has only this expense
        await Onyx.set(ONYXKEYS.TRANSACTION_THREAD_NAVIGATION_TRANSACTION_IDS, ['t1']);
        await waitForBatchedUpdates();
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_REPORT, oneExpenseReport);

        // Then the composer auto-focuses as usual
        expect(result.current).toBe(false);
    });

    it('reserves the arrow keys for report results without a transaction carousel', async () => {
        // Given a fresh Reports search with no expense navigation history
        await Onyx.set(ONYXKEYS.TRANSACTION_THREAD_NAVIGATION_TRANSACTION_IDS, null);
        await waitForBatchedUpdates();

        // When the user opens a single-expense report with a neighboring report
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_MONEY_REQUEST_REPORT, oneExpenseReport, ['1', '3']);

        // Then the composer leaves the arrow keys available to the report header
        expect(result.current).toBe(true);
    });

    it('skips autofocus after a reload before Search publishes its sorted rows', async () => {
        // Given only the saved report search and its snapshot survive the reload
        const hash = 42;
        const currentReportKey = `${ONYXKEYS.COLLECTION.REPORT}1` as const;
        const nextReportKey = `${ONYXKEYS.COLLECTION.REPORT}3` as const;
        await Onyx.set(ONYXKEYS.TRANSACTION_THREAD_NAVIGATION_TRANSACTION_IDS, null);
        await Onyx.merge(ONYXKEYS.REPORT_NAVIGATION_LAST_SEARCH_QUERY, {queryJSON: {type: CONST.SEARCH.DATA_TYPES.EXPENSE_REPORT, hash}});
        await Onyx.merge(`${ONYXKEYS.COLLECTION.SNAPSHOT}${hash}`, {
            data: {[currentReportKey]: {reportID: '1'}, [nextReportKey]: {reportID: '3'}},
        });
        await waitForBatchedUpdates();

        // When the report reopens before the search list mounts
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_MONEY_REQUEST_REPORT, oneExpenseReport);

        // Then the first render reserves the arrow keys for the restored results
        expect(result.current).toBe(true);
    });

    it.each([
        {scenario: 'only the current report', ids: ['1']},
        {scenario: 'an unreported placeholder as the only neighbor', ids: ['1', CONST.REPORT.UNREPORTED_REPORT_ID]},
        {scenario: 'results unrelated to the open report', ids: ['3', '4']},
    ])('keeps autofocus with $scenario', ({ids}) => {
        // Given the previous expense carousel still contains two transaction IDs
        // When the current report has no navigable neighbor in Search
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_MONEY_REQUEST_REPORT, oneExpenseReport, ids);

        // Then stale transaction IDs do not suppress composer focus
        expect(result.current).toBe(false);
    });

    it('keeps auto-focus for a regular chat', () => {
        // Given a regular chat opened in the RHP
        const {result} = renderOnScreen(SCREENS.RIGHT_MODAL.SEARCH_REPORT, chatReport);

        // Then the composer auto-focuses as usual
        expect(result.current).toBe(false);
    });
});
