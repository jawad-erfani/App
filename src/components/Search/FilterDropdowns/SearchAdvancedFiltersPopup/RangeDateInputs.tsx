/** The Filters popover has room for two date fields but not two full calendars. */
import DatePicker from '@components/DatePicker';
import type {RangeDatePickerProps} from '@components/Search/FilterComponents/RangeDatePicker';

import useLocalize from '@hooks/useLocalize';
import useThemeStyles from '@hooks/useThemeStyles';

import DateUtils from '@libs/DateUtils';

import CONST from '@src/CONST';

import React from 'react';
import {View} from 'react-native';

type RangeDateInputsProps = Omit<RangeDatePickerProps, 'forceVertical'>;

function RangeDateInputs({fromValue, toValue, onFromSelected, onToSelected}: RangeDateInputsProps) {
    const styles = useThemeStyles();
    const {translate} = useLocalize();

    return (
        <View style={styles.mh5}>
            <DatePicker
                inputID="from"
                label={translate('common.from')}
                value={fromValue ?? ''}
                minDate={CONST.CALENDAR_PICKER.MIN_DATE}
                maxDate={DateUtils.parseCalendarDate(toValue) ?? CONST.CALENDAR_PICKER.MAX_DATE}
                onInputChange={onFromSelected}
                shouldDeferShowUntilPositioned
                sentryLabel={CONST.SENTRY_LABEL.DATE_FILTER.RANGE_FROM}
            />
            <DatePicker
                inputID="to"
                label={translate('common.to')}
                value={toValue ?? ''}
                minDate={DateUtils.parseCalendarDate(fromValue) ?? CONST.CALENDAR_PICKER.MIN_DATE}
                maxDate={CONST.CALENDAR_PICKER.MAX_DATE}
                onInputChange={onToSelected}
                shouldDeferShowUntilPositioned
                sentryLabel={CONST.SENTRY_LABEL.DATE_FILTER.RANGE_TO}
            />
        </View>
    );
}

export default RangeDateInputs;
