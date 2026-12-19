import {ObsOutputListItemDto} from '__types/obs/responses';
import {TEMPORARY_OUTPUT_NAME_PATTERN} from '__utils/consts';

export const isStreamOutput = ({outputName, outputFlags}: ObsOutputListItemDto) => {
    return Boolean(outputFlags?.OBS_OUTPUT_SERVICE) && !TEMPORARY_OUTPUT_NAME_PATTERN.test(outputName);
};
