import type {Nullable} from 'infrastructure/common';
import castArray from 'lodash/castArray';
import {
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    HELP_MOTION_DURATION_MS,
    HELP_SECTION_SELECTOR,
    HELP_SECTIONS,
} from '../consts';
import style from '../style.module.scss';

export const useActiveSection = () => {
    const [activeKey, setActiveKey] = useState<Nullable<string>>(HELP_SECTIONS[0].key);

    const labelRefs = useRef<Record<string, Nullable<HTMLSpanElement>>>({});

    const startOffsetRef = useRef(0);

    const getSectionOffset = (key: string) => {
        const section = labelRefs.current[key]?.closest(HELP_SECTION_SELECTOR);
        const body = section?.closest(`.${style.body}`);

        return section && body ? section.getBoundingClientRect().top - body.getBoundingClientRect().top : null;
    };

    const onSectionChange = (keys: string | string[]) => {
        const [openedKey = null] = castArray(keys);

        startOffsetRef.current = openedKey ? getSectionOffset(openedKey) ?? 0 : 0;

        setActiveKey(openedKey);
    };

    useEffect(() => {
        const body = activeKey ? labelRefs.current[activeKey]?.closest(`.${style.body}`) : null;

        if (!activeKey || !body) {
            return;
        }

        const startTime = performance.now();

        let frameId = 0;

        const glide = (now: number) => {
            const progress = Math.min((now - startTime) / HELP_MOTION_DURATION_MS, 1);
            const remainingShare = progress < 0.5
                ? 1 - (4 * (progress ** 3))
                : (((2 - (2 * progress)) ** 3) / 2);
            const targetOffset = startOffsetRef.current * remainingShare;
            const currentOffset = getSectionOffset(activeKey) ?? 0;

            body.scrollTop += currentOffset - targetOffset;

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
