import {
    describe,
    expect,
    it,
} from 'vitest';

import {AdviceEnum} from '__types/stats/views';
import {GRAPH_SPAN_SEC, OFF_OUTPUT_VIEW} from '__utils/consts';

import {StatsTracker} from '../StatsTracker';

import {
    BRIDGE_SAMPLE_VIEW,
    CLOSE_LIVE_PAIR,
    CHANGED_OWNED_TARGET,
    FIRST_BRIDGE_PAIR,
    FIRST_LIVE_PAIR,
    FIRST_STATS_PAIR,
    LIVE_OUTPUT_VIEW,
    LIVE_PAIR,
    MAIN_TARGET,
    MEASURED_TARGET,
    OWNED_FIRST_BRIDGE_PAIR,
    OWNED_SECOND_BRIDGE_PAIR,
    OWNED_TARGET,
    NEXT_RESUMED_LIVE_PAIR,
    OBS_GENERAL_VIEW,
    OFFLINE_PAIR,
    OUTPUT_10_OF_1000_PAIRS,
    OUTPUT_12_OF_1060_PAIRS,
    OUTPUT_13_OF_1120_PAIRS,
    PAIRS_WITH_VIDEO_SETTINGS,
    RECONNECTING_PAIR,
    RENDER_10_OF_1000_PAIRS,
    RENDER_12_OF_1060_PAIRS,
    RENDER_28_OF_1000_PAIRS,
    RENDER_30_OF_1060_PAIRS,
    RENDER_31_OF_1120_PAIRS,
    RENDER_35_OF_1180_NEW_STREAM_PAIRS,
    RENDER_35_OF_1180_PAIRS,
    RESET_GRAPHS_LAG,
    RESTARTED_LIVE_PAIR,
    RESTARTED_OUTPUT_VIEW,
    RESUMED_LIVE_GRAPH,
    RESUMED_LIVE_PAIR,
    SECOND_BRIDGE_PAIR,
    SECOND_LIVE_GRAPH,
    SECOND_LIVE_PAIR,
    SECOND_LIVE_VIEW,
    SECOND_STATS_PAIR,
    STALLED_LIVE_PAIR,
    STATS_PAIR,
    SUSPENDED_STREAM_LAG,
    VIDEO_SETTINGS_PAIR,
} from './consts';

describe('StatsTracker', () => {
    it('counts lag from the panel connection and again from the stream start', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], RENDER_28_OF_1000_PAIRS, 0);

        const beforeStream = tracker.ingest([MAIN_TARGET], RENDER_30_OF_1060_PAIRS, 1000);

        expect(beforeStream.general?.rendering).toMatchObject({skipped: 2, total: 60});

        const streamStart = tracker.ingest([MAIN_TARGET], RENDER_31_OF_1120_PAIRS, 2000);

        expect(streamStart.general?.rendering).toMatchObject({skipped: 0, total: 0});

        const duringStream = tracker.ingest([MAIN_TARGET], RENDER_35_OF_1180_PAIRS, 3000);

        expect(duringStream.general?.rendering).toMatchObject({skipped: 4, total: 60});
    });

    it('keeps counting when OBS fails to answer about the stream for a moment', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], OUTPUT_10_OF_1000_PAIRS, 0);

        tracker.ingest([MAIN_TARGET], OUTPUT_12_OF_1060_PAIRS, 1000);

        const afterFailure = tracker.ingest([MAIN_TARGET], OUTPUT_13_OF_1120_PAIRS, 2000);

        expect(afterFailure.general?.encoding).toMatchObject({skipped: 3, total: 120});
    });

    it('keeps the lag start when the graphs are reset', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], RENDER_10_OF_1000_PAIRS, 0);

        tracker.resetGraphs();

        const afterReset = tracker.ingest([MAIN_TARGET], RENDER_12_OF_1060_PAIRS, 1000);

        expect(afterReset.general?.rendering).toEqual(RESET_GRAPHS_LAG);
    });

    it('keeps the lag from the stream start while OBS is out of reach', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], RENDER_31_OF_1120_PAIRS, 0);

        tracker.suspend(500);

        const afterReconnect = tracker.ingest([MAIN_TARGET], RENDER_35_OF_1180_PAIRS, 1000);

        expect(afterReconnect.general?.rendering).toEqual(SUSPENDED_STREAM_LAG);
    });

    it('counts lag from the new stream start when the stream restarted while OBS was out of reach', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], RENDER_31_OF_1120_PAIRS, 0);

        tracker.suspend(500);
        tracker.suspend(10_000);

        const afterReconnect = tracker.ingest([MAIN_TARGET], RENDER_35_OF_1180_NEW_STREAM_PAIRS, 20_000);

        expect(afterReconnect.general?.rendering).toMatchObject({skipped: 0, total: 0});
    });

    it('starts counting lag again after a reconnect', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], RENDER_10_OF_1000_PAIRS, 0);

        tracker.reset();

        const afterReconnect = tracker.ingest([MAIN_TARGET], RENDER_12_OF_1060_PAIRS, 1000);

        expect(afterReconnect.general?.rendering).toMatchObject({skipped: 0, total: 0});
    });

    it('advises on a reconnect once it has lasted three seconds', () => {
        const tracker = new StatsTracker();

        tracker.ingest([MAIN_TARGET], [STATS_PAIR, LIVE_PAIR], 0);
        tracker.ingest([MAIN_TARGET], [STATS_PAIR, RECONNECTING_PAIR], 1000);

        const beforeDelay = tracker.ingest([MAIN_TARGET], [STATS_PAIR, RECONNECTING_PAIR], 2000);

        expect(beforeDelay.outputs[MAIN_TARGET.key].advices).toEqual([]);

        const afterDelay = tracker.ingest([MAIN_TARGET], [STATS_PAIR, RECONNECTING_PAIR], 4000);

        expect(afterDelay.outputs[MAIN_TARGET.key].advices).toEqual([AdviceEnum.Reconnecting]);
    });

    it('takes the frame rate set in OBS from the video settings and keeps it', () => {
        const tracker = new StatsTracker();

        expect(tracker.ingest([MAIN_TARGET], [STATS_PAIR, LIVE_PAIR], 0).general?.targetFps).toBeNull();

        expect(tracker.ingest([MAIN_TARGET], PAIRS_WITH_VIDEO_SETTINGS, 1000).general?.targetFps).toBeCloseTo(59.94, 2);
        expect(tracker.ingest([MAIN_TARGET], [STATS_PAIR, LIVE_PAIR], 2000).general?.targetFps).toBeCloseTo(59.94, 2);
    });

    it('counts an output of the bridge by the time of its sample and skips a repeated sample', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MEASURED_TARGET], [FIRST_BRIDGE_PAIR], 0);

        const nextSample = tracker.ingest([MEASURED_TARGET], [SECOND_BRIDGE_PAIR], 1700).outputs[MEASURED_TARGET.key];

        expect(nextSample).toMatchObject(BRIDGE_SAMPLE_VIEW);

        const repeatedSample = tracker.ingest([MEASURED_TARGET], [SECOND_BRIDGE_PAIR], 2700).outputs[MEASURED_TARGET.key];

        expect(repeatedSample.graph).toHaveLength(1);
    });

    it('counts a running output for its target after the address of the target changes', () => {
        const tracker = new StatsTracker();
        tracker.ingest([OWNED_TARGET], [OWNED_FIRST_BRIDGE_PAIR], 0);

        const nextSample = tracker.ingest([CHANGED_OWNED_TARGET], [OWNED_SECOND_BRIDGE_PAIR], 1000).outputs[OWNED_TARGET.key];

        expect(nextSample).toMatchObject(BRIDGE_SAMPLE_VIEW);
    });

    it('keeps the card of a bridge output while the bridge does not answer', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MEASURED_TARGET], [FIRST_BRIDGE_PAIR], 0);

        const nextSample = tracker.ingest([MEASURED_TARGET], [SECOND_BRIDGE_PAIR], 1000).outputs[MEASURED_TARGET.key];
        const withoutBridge = tracker.ingest([MEASURED_TARGET], [], 2000).outputs[MEASURED_TARGET.key];

        expect(withoutBridge).toBe(nextSample);
    });

    it('turns the bytes, frames and congestion of a live output into the card numbers', () => {
        const tracker = new StatsTracker();
        const firstView = tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000).outputs[MAIN_TARGET.key];

        expect(firstView).toMatchObject(LIVE_OUTPUT_VIEW);

        const secondView = tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000).outputs[MAIN_TARGET.key];

        expect(secondView).toMatchObject(SECOND_LIVE_VIEW);

        expect(secondView.graph).toEqual(SECOND_LIVE_GRAPH);
    });

    it('keeps the graph while OBS is out of reach and starts a new line after the reconnect', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);
        tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000);

        tracker.suspend(3000);

        const offlineView = tracker.advance(4000);

        expect(offlineView.outputs[MAIN_TARGET.key]).toMatchObject({kbps: null, graph: SECOND_LIVE_GRAPH});
        expect(offlineView.now).toBe(4000);

        tracker.ingest([MAIN_TARGET], [RESUMED_LIVE_PAIR], 5000);

        const resumedView = tracker.ingest([MAIN_TARGET], [NEXT_RESUMED_LIVE_PAIR], 6000).outputs[MAIN_TARGET.key];

        expect(resumedView.graph).toEqual(RESUMED_LIVE_GRAPH);
    });

    it('lets the graph run out while OBS stays out of reach longer than the graph span', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);
        tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000);

        tracker.suspend(3000);

        const offlineView = tracker.advance(2001 + (GRAPH_SPAN_SEC * 1000));

        expect(offlineView.outputs[MAIN_TARGET.key].graph).toEqual([]);
    });

    it('counts the bitrate by the stream time from OBS, not by when the answer came', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);

        const lateAnswerView = tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 1300).outputs[MAIN_TARGET.key];

        expect(lateAnswerView.kbps).toBe(4000);
    });

    it('keeps the bitrate and the graph when two answers of OBS come too close together', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);
        tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000);

        const closeView = tracker.ingest([MAIN_TARGET], [CLOSE_LIVE_PAIR], 2100).outputs[MAIN_TARGET.key];

        expect(closeView.kbps).toBe(4000);
        expect(closeView.graph).toEqual(SECOND_LIVE_GRAPH);
    });

    it('shows zero while the stream time from OBS stands still during a reconnect', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);
        tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000);

        const stalledView = tracker.ingest([MAIN_TARGET], [STALLED_LIVE_PAIR], 3000).outputs[MAIN_TARGET.key];

        expect(stalledView).toMatchObject({isReconnecting: true, kbps: 0});
    });

    it('shows a stopped output as off', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);

        const stoppedView = tracker.ingest([MAIN_TARGET], [OFFLINE_PAIR], 2000).outputs[MAIN_TARGET.key];

        expect(stoppedView).toEqual(OFF_OUTPUT_VIEW);
    });

    it('starts the bitrate and the graph again when OBS restarts its counters', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_LIVE_PAIR], 1000);

        tracker.ingest([MAIN_TARGET], [SECOND_LIVE_PAIR], 2000);

        const restartedView = tracker.ingest([MAIN_TARGET], [RESTARTED_LIVE_PAIR], 3000).outputs[MAIN_TARGET.key];

        expect(restartedView).toMatchObject(RESTARTED_OUTPUT_VIEW);
        expect(restartedView.graph).toEqual([]);
    });

    it('passes the frame rate, frame time, memory and skipped frames of OBS to the OBS card', () => {
        const tracker = new StatsTracker();
        tracker.ingest([MAIN_TARGET], [FIRST_STATS_PAIR, VIDEO_SETTINGS_PAIR], 1000);

        const general = tracker.ingest([MAIN_TARGET], [SECOND_STATS_PAIR], 2000).general;

        expect(general).toMatchObject(OBS_GENERAL_VIEW);
    });
});
