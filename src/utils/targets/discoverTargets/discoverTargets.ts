import countBy from 'lodash/countBy';
import groupBy from 'lodash/groupBy';
import isString from 'lodash/isString';
import some from 'lodash/some';
import uniq from 'lodash/uniq';

import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';
import {ObsOutputListDto, ObsStreamServiceDto} from '__types/obs/responses';
import {OutputOriginEnum, StreamTargetDto} from '__types/targets';
import {getBridgeData} from '__utils/bridge/batch/getBridgeData';
import {getConfiguredTargets} from '__utils/bridge/getConfiguredTargets';
import {getMeasuredOutputs} from '__utils/bridge/getMeasuredOutputs';
import {getOutputKey} from '__utils/bridge/getOutputKey';
import {MAIN_OUTPUT_NAMES, MAIN_TARGET_KEY} from '__utils/consts';
import {findResponseData} from '__utils/requests/results/findResponseData';

import {detectPlatform} from '../detectPlatform';
import {isStreamOutput} from '../isStreamOutput';

import {addSharedKeyNotes} from './addSharedKeyNotes';
import {buildIdentifiedTargets} from './buildIdentifiedTargets';
import {buildNamedTarget} from './buildNamedTarget';
import {selectShownOutputs} from './selectShownOutputs';

const {GetStreamServiceSettings, GetOutputList} = ObsRequestTypeEnum;

export const discoverTargets = (pairs: RequestResultPairDto[]): StreamTargetDto[] | null => {
    const service = findResponseData<ObsStreamServiceDto>(pairs, GetStreamServiceSettings);
    const outputList = findResponseData<ObsOutputListDto>(pairs, GetOutputList);

    if (!service || !outputList) {
        return null;
    }

    const outputs = outputList.outputs || [];
    const bridgeData = getBridgeData(pairs);
    const bridgeServers = bridgeData && new Map(bridgeData.outputs.map(({name, server}) => [name, server]));
    const measuredOutputs = groupBy(getMeasuredOutputs(bridgeData), 'name');
    const configuredTargets = getConfiguredTargets(bridgeData);
    const configuredOutputs = groupBy(configuredTargets, 'name');

    const titleEntries = configuredTargets.map((target): [string, string] => [
        getOutputKey(target),
        isString(target.title) ? target.title.trim() : '',
    ]);

    const titles = new Map(titleEntries);
    const mainKeyId = isString(bridgeData?.mainKeyId) ? bridgeData.mainKeyId : null;
    const {service: serviceName, server} = service.streamServiceSettings || {};

    const main: StreamTargetDto = {
        key: MAIN_TARGET_KEY,
        origin: OutputOriginEnum.Main,
        outputName: null,
        outputId: null,
        keyId: mainKeyId,
        pluginName: null,
        targetTitle: null,
        platform: detectPlatform(serviceName ?? null, server ?? null, null),
        notes: [],
    };

    const pluginOutputNames = outputs
        .filter(output => isStreamOutput(output) && !MAIN_OUTPUT_NAMES.includes(output.outputName))
        .map(({outputName}) => outputName);

    const counts = countBy(pluginOutputNames);

    const allOutputNames: string[] = [
        ...Object.keys(counts),
        ...Object.keys(configuredOutputs),
    ];

    const outputNames = uniq(allOutputNames).sort();

    const plugins = outputNames.flatMap(outputName => {
        const measured = measuredOutputs[outputName] ?? [];
        const configured = configuredOutputs[outputName] ?? [];
        const areTargetsKnown = some(measured, 'targetId') || some(configured, 'targetId');
        const count = counts[outputName] ?? 0;

        if (!areTargetsKnown && measured.length !== count) {
            return [buildNamedTarget(outputName, count, bridgeServers?.get(outputName) ?? null)];
        }

        return buildIdentifiedTargets(selectShownOutputs(measured, configured, areTargetsKnown), titles, mainKeyId);
    });

    return [main, ...addSharedKeyNotes(plugins, mainKeyId)];
};
