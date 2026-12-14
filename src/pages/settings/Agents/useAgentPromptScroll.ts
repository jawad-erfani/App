/** Keep the agent prompt and its submit button visible when the keyboard opens or reopens. */
import type {AnimatedTextInputRef} from '@components/RNTextInput';

import useKeyboardDrivenScroll from '@hooks/useKeyboardDrivenScroll';
import SCROLL_TO_END_OFFSET from '@hooks/useKeyboardDrivenScroll/scrollToEndOffset';
import type {KeyboardScrollable, ScrollWithKeyboardOptions} from '@hooks/useKeyboardDrivenScroll/types';
import useScrollOnKeyboardReopen from '@hooks/useScrollOnKeyboardReopen';

import getPlatform from '@libs/getPlatform';

import CONST from '@src/CONST';

import type {RefObject} from 'react';
import type {AnimatedRef} from 'react-native-reanimated';

import {useRef} from 'react';

const platform = getPlatform();

function useAgentPromptScroll(scrollViewRef: AnimatedRef<KeyboardScrollable>, promptTopOffsetRef?: RefObject<number>) {
    const inputRef = useRef<AnimatedTextInputRef>(null);
    // Both forms disable Android's native focus scroll while the prompt is focused.
    const scrollWithKeyboard = useKeyboardDrivenScroll(scrollViewRef, platform !== CONST.PLATFORM.ANDROID);

    const revealPrompt = (options?: ScrollWithKeyboardOptions) => {
        if (platform === CONST.PLATFORM.WEB) {
            return;
        }
        scrollWithKeyboard(promptTopOffsetRef?.current ?? SCROLL_TO_END_OFFSET, options);
    };

    const resetScrollOnReopen = useScrollOnKeyboardReopen(inputRef, () => revealPrompt({shouldIgnoreEarlierDrag: true}), true, 'willShow');

    const revealFocusedPrompt = () => {
        resetScrollOnReopen();
        revealPrompt();
    };

    return {inputRef, revealFocusedPrompt, revealPrompt, resetScrollOnReopen};
}

export default useAgentPromptScroll;
