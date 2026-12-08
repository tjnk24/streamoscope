import type {ParseKeys} from 'i18next';
import type {Nullable} from 'infrastructure/common';
import {RefObject} from 'react';

import {StatKey} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';

import {ExampleValueDto} from './components/example-value/types';

export enum HelpRatingEnum {
    Good = 'good',
    Warn = 'warn',
    Bad = 'bad',
}

type HelpExampleDto = {
    rating: HelpRatingEnum;
    level?: HealthLevelEnum;
    value: ExampleValueDto;
};

type HelpStatDto = {
    key: StatKey;
    titleKey: ParseKeys;
    textKey: ParseKeys;
    noteKey?: ParseKeys;
    examples?: HelpExampleDto[];
};

export type HelpSectionDto = {
    key: string;
    titleKey: ParseKeys;
    textKey: ParseKeys;
    noteKey?: ParseKeys;
    stats?: HelpStatDto[];
};

export type LabelRefsDto = RefObject<Record<string, Nullable<HTMLSpanElement>>>;

export type StatRefsDto = RefObject<Partial<Record<StatKey, Nullable<HTMLDivElement>>>>;
