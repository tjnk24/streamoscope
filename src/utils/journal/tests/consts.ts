import {OutputOriginEnum, StreamTargetDto} from '__types/targets';

const {Plugin} = OutputOriginEnum;

export const TARGET: StreamTargetDto = {
    key: 'main',
    origin: OutputOriginEnum.Main,
    outputName: null,
    outputId: null,
    keyId: null,
    pluginName: null,
    targetTitle: null,
    platform: {
        title: 'live.example.com',
        color: '#000',
        isKnown: false,
        choices: [],
        guess: null,
    },
    notes: [],
};

export const NAMED_PLUGIN_TARGET: StreamTargetDto = {
    ...TARGET,
    origin: Plugin,
    outputName: 'multi-output',
};

export const KNOWN_PLATFORM_TARGET: StreamTargetDto = {
    ...TARGET,
    platform: {
        title: 'Twitch',
        color: '#000',
        isKnown: true,
        choices: [],
        guess: null,
    },
};

export const MEASURED_PLUGIN_TARGET: StreamTargetDto = {
    ...TARGET,
    origin: Plugin,
    outputName: 'multi-output',
    outputId: 'a3f91c07',
};
