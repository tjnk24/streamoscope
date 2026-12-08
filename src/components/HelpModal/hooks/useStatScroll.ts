import {useEffect, useRef} from 'react';
import {useSelector} from 'react-redux';

import {helpModalSelector} from '__selectors/helpModalSelectors';

import {StatRefsDto} from '../types';
import {scrollToOffset} from '../utils/scrollToOffset';

export const useStatScroll = () => {
    const {statKey} = useSelector(helpModalSelector);

    const statRefs: StatRefsDto = useRef({});

    useEffect(() => {
        if (!statKey) {
            return;
        }

        const frameId = requestAnimationFrame(() => scrollToOffset(statRefs.current[statKey] ?? null, 0));

        return () => cancelAnimationFrame(frameId);
    }, [statKey]);

    return statRefs;
};
