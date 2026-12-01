import {
    describe,
    expect,
    it,
} from 'vitest';

import {JournalLevelEnum} from '__types/journal';

import {describeJournalChanges} from '../describeJournalChanges';

import {
    CHANGED_SETTINGS_ENTRIES,
    CHOSEN_PLATFORM_ENTRIES,
    CHOSEN_PLATFORM_SNAPSHOT,
    CLOSED_SNAPSHOT,
    FAILED_UPDATE_ENTRY,
    FAILED_UPDATE_SNAPSHOT,
    HEALTH_ENTRIES,
    HIDDEN_CARDS_ENTRIES,
    HIDDEN_CARDS_SNAPSHOT,
    LIGHT_COLORS_SNAPSHOT,
    LOST_CONNECTION_ENTRIES,
    MISSING_BRIDGE_SNAPSHOT,
    NO_AUTO_UPDATE_SNAPSHOT,
    PICKED_COLORS_ENTRIES,
    RECONNECTING_SNAPSHOT,
    ROLLBACK_ENTRIES,
    ROLLED_BACK_SNAPSHOT,
    SNAPSHOT,
    STOPPED_SNAPSHOT,
    UNSTABLE_SNAPSHOT,
} from './consts';

const {Info, Warn} = JournalLevelEnum;

describe('describeJournalChanges', () => {
    it('writes nothing when nothing changed', () => {
        const entries = describeJournalChanges(SNAPSHOT, {...SNAPSHOT});

        expect(entries).toEqual([]);
    });

    it('writes a lost connection with its close code', () => {
        const entries = describeJournalChanges(SNAPSHOT, CLOSED_SNAPSHOT);

        expect(entries).toEqual(LOST_CONNECTION_ENTRIES);
    });

    it('writes when the bridge goes missing, but not when it comes back to missing state unchanged', () => {
        const missingLevels = describeJournalChanges(SNAPSHOT, MISSING_BRIDGE_SNAPSHOT).map(({level}) => level);
        const repeatedEntries = describeJournalChanges(MISSING_BRIDGE_SNAPSHOT, MISSING_BRIDGE_SNAPSHOT);

        expect(missingLevels).toEqual([Warn]);
        expect(repeatedEntries).toEqual([]);
    });

    it('writes a failed update as an error', () => {
        const [entry] = describeJournalChanges(SNAPSHOT, FAILED_UPDATE_SNAPSHOT);

        expect(entry).toEqual(FAILED_UPDATE_ENTRY);
    });

    it('writes a rollback as a warning', () => {
        const entries = describeJournalChanges(SNAPSHOT, ROLLED_BACK_SNAPSHOT);

        expect(entries).toEqual(ROLLBACK_ENTRIES);
    });

    it('writes the health of an output with the dropped frames', () => {
        const worsenedEntries = describeJournalChanges(SNAPSHOT, UNSTABLE_SNAPSHOT);
        const recoveredLevels = describeJournalChanges(UNSTABLE_SNAPSHOT, SNAPSHOT).map(({level}) => level);

        expect(worsenedEntries).toEqual(HEALTH_ENTRIES);

        expect(recoveredLevels).toEqual([Info]);
    });

    it('writes reconnecting and the end of a stream', () => {
        const [reconnectingEntry] = describeJournalChanges(SNAPSHOT, RECONNECTING_SNAPSHOT);
        const [stoppedEntry] = describeJournalChanges(SNAPSHOT, STOPPED_SNAPSHOT);

        expect(reconnectingEntry.message).toBe('reconnecting');
        expect(stoppedEntry.message).toBe('stream stopped');
    });

    it('writes the platform the user chose for a card and its reset', () => {
        const chosenEntries = describeJournalChanges(SNAPSHOT, CHOSEN_PLATFORM_SNAPSHOT);
        const [resetEntry] = describeJournalChanges(CHOSEN_PLATFORM_SNAPSHOT, SNAPSHOT);

        expect(chosenEntries).toEqual(CHOSEN_PLATFORM_ENTRIES);

        expect(resetEntry.message).toBe('chosen platform=none');
    });

    it('writes the settings the user changed', () => {
        const entries = describeJournalChanges(SNAPSHOT, NO_AUTO_UPDATE_SNAPSHOT);

        expect(entries).toEqual(CHANGED_SETTINGS_ENTRIES);
    });

    it('writes the cards the user hid', () => {
        const hiddenEntries = describeJournalChanges(SNAPSHOT, HIDDEN_CARDS_SNAPSHOT);
        const [restoredEntry] = describeJournalChanges(HIDDEN_CARDS_SNAPSHOT, SNAPSHOT);

        expect(hiddenEntries).toEqual(HIDDEN_CARDS_ENTRIES);

        expect(restoredEntry.message).toBe('changed hidden_cards=none');
    });

    it('writes the colors the user picked', () => {
        const entries = describeJournalChanges(SNAPSHOT, LIGHT_COLORS_SNAPSHOT);

        expect(entries).toEqual(PICKED_COLORS_ENTRIES);
    });
});
