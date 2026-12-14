import {SearchResultsContext} from '@components/Search/SearchContext';

import useOnyx from '@hooks/useOnyx';
import useOnyxState from '@hooks/useOnyxState';

import getPlatform from '@libs/getPlatform';
import {isOneTransactionReport, isReportTransactionThread} from '@libs/ReportUtils';

import CONST from '@src/CONST';
import ONYXKEYS from '@src/ONYXKEYS';
import SCREENS from '@src/SCREENS';
import type {Report} from '@src/types/onyx';

import type {OnyxEntry} from 'react-native-onyx';

import {NavigationRouteContext} from '@react-navigation/native';
import {use, useContext} from 'react';

// The arrow keys only page between expenses on web, so native keeps its usual composer focus.
const isWeb = getPlatform() === CONST.PLATFORM.WEB;

const hasExpenseCarouselSelector = (transactionIDs: string[] | undefined) => (transactionIDs?.length ?? 0) > 1;

/** Keep arrow keys available to the current list when the composer would otherwise autofocus. */
function useShouldSkipComposerAutoFocus(report: OnyxEntry<Report>): boolean {
    // Read off the context because `useRoute` throws outside a screen.
    const routeName = useContext(NavigationRouteContext)?.name;
    const [hasExpenseCarousel = false] = useOnyx(ONYXKEYS.TRANSACTION_THREAD_NAVIGATION_TRANSACTION_IDS, {selector: hasExpenseCarouselSelector});

    const isReportSearch = isWeb && routeName === SCREENS.RIGHT_MODAL.SEARCH_MONEY_REQUEST_REPORT;
    const results = isReportSearch ? use(SearchResultsContext) : undefined;
    const ids = results?.sortedReportIDs;
    const reportID = report?.reportID;

    // On reload the header can use the saved snapshot before Search publishes its sorted rows.
    const hasSnapshotNavigation = useOnyxState((state) => {
        if (!isReportSearch || !reportID || ids?.length) {
            return false;
        }
        const query = state[ONYXKEYS.REPORT_NAVIGATION_LAST_SEARCH_QUERY]?.queryJSON;
        if (query?.type !== CONST.SEARCH.DATA_TYPES.EXPENSE_REPORT) {
            return false;
        }
        const snapshot = state[`${ONYXKEYS.COLLECTION.SNAPSHOT}${query.hash}`];
        const prefix = ONYXKEYS.COLLECTION.REPORT;
        const currentKey = `${prefix}${reportID}` as const;
        const data = snapshot?.data;
        return (
            !!snapshot?.search?.isLoading ||
            (!!data?.[currentKey] && Object.keys(data).some((key) => key.startsWith(prefix) && key !== currentKey && key !== `${prefix}${CONST.REPORT.UNREPORTED_REPORT_ID}`))
        );
    });

    if (isReportSearch) {
        return (
            hasSnapshotNavigation ||
            !!results?.currentSearchResults?.search?.isLoading ||
            (!!reportID && !!ids?.includes(reportID) && ids.some((id) => !!id && id !== reportID && id !== CONST.REPORT.UNREPORTED_REPORT_ID))
        );
    }

    const isExpenseView = isReportTransactionThread(report) || isOneTransactionReport(report);
    return isWeb && routeName !== SCREENS.REPORT && hasExpenseCarousel && isExpenseView;
}

export default useShouldSkipComposerAutoFocus;
