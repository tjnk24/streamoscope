import {vi} from 'vitest';

import type {BaseStore} from '__reducers';

export const storeState = vi.fn<() => BaseStore>();

export const useSelector = (selector: (state: BaseStore) => unknown) => selector(storeState());
