import type {Nullable} from 'infrastructure/common';
import castArray from 'lodash/castArray';
import {
    useEffect,
    useRef,
    useState,
} from 'react';
import {useSelector} from 'react-redux';

import {helpModalSelector} from '__selectors/helpModalSelectors';

import {HELP_MOTION_DURATION_MS, HELP_SECTION_SELECTOR} from '../consts';
import {LabelRefsDto} from '../types';
import {getBodyOffset} from '../utils/getBodyOffset';
import {getRemainingShare} from '../utils/getRemainingShare';
import {getSectionKey} from '../utils/getSectionKey';
import {scrollToOffset} from '../utils/scrollToOffset';

export const useActiveSection = () => {
    const {statKey} = useSelector(helpModalSelector);

    const [activeKey, setActiveKey] = useState<Nullable<string>>(() => getSectionKey(statKey));

    const labelRefs: LabelRefsDto = useRef({});

    const startOffsetRef = useRef(0);

    const isGlideEnabledRef = useRef(false);

    const getSection = (key: Nullable<string>) => {
        const label = key ? labelRefs.current[key] : null;

        return label?.closest(HELP_SECTION_SELECTOR) ?? null;
    };

    const onSectionChange = (keys: string | string[]) => {
        const [openedKey = null] = castArray(keys);

        startOffsetRef.current = getBodyOffset(getSection(openedKey)) ?? 0;
        isGlideEnabledRef.current = true;

        setActiveKey(openedKey);
    };

    useEffect(() => {
        if (!activeKey || !isGlideEnabledRef.current) {
            return;
        }

        const startTime = performance.now();

        let frameId = 0;

        const glide = (now: number) => {
            const progress = Math.min((now - startTime) / HELP_MOTION_DURATION_MS, 1);
            const targetOffset = startOffsetRef.current * getRemainingShare(progress);

            scrollToOffset(getSection(activeKey), targetOffset);

            if (progress < 1) {
                frameId = requestAnimationFrame(glide);
            }
        };

        frameId = requestAnimationFrame(glide);

        return () => cancelAnimationFrame(frameId);
    }, [activeKey]);

    return {
        activeKey,
        labelRefs,
        onSectionChange,
    };
};
