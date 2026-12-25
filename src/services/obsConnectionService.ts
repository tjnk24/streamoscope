import type {Nullable} from 'infrastructure/common';
import isEmpty from 'lodash/isEmpty';
import isEqual from 'lodash/isEqual';

import {commonActions} from '__actions';
import {connectionSelector} from '__selectors/connectionSelectors';
import {settingsSelector} from '__selectors/settingsSelectors';
import {statsSelector} from '__selectors/statsSelectors';
import {updateSelector} from '__selectors/updateSelectors';
import {getStore} from '__store';
import {HardwareDto} from '__types/bridge';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {PasswordChangeDto, PasswordChangeResultEnum} from '__types/connection/passwordChange';
import {
    InFlightBatchDto,
    ObsEventTypeEnum,
    ObsMessageDto,
    ObsOpCodeEnum,
    ObsSceneCollectionEventDto,
} from '__types/obs/messages';
import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {
    ObsRequestDto,
    ObsRequestResultDto,
    ProfileParameterKeyDto,
    RequestResultPairDto,
} from '__types/obs/requests';
import {StatsViewDto} from '__types/stats/views';
import {ObsThemeDto} from '__types/theme';
import {getObsTheme} from '__utils/appearance/getObsTheme';
import {parseObsTheme} from '__utils/appearance/parseObsTheme';
import {getAuthString} from '__utils/auth/getAuthString';
import {getBridgeUpdate} from '__utils/bridge/batch/getBridgeUpdate';
import {getHardware} from '__utils/bridge/batch/getHardware';
import {getTargetsSignature} from '__utils/bridge/batch/getTargetsSignature';
import {BridgeWatch} from '__utils/bridge/BridgeWatch';
import {
    ABNORMAL_CLOSE_CODE,
    AUTHENTICATION_FAILED_CLOSE_CODE,
    COLLECTION_SWITCH_TIMEOUT_MS,
    CONFIG_EVENT_SUBSCRIPTION,
    DISCOVERY_EVERY_POLLS,
    OBS_RPC_VERSION,
    OBS_WEBSOCKET_PROTOCOL,
    POLL_INTERVAL_MS,
    FILE_PROTOCOL,
    OBS_THEME_FILE_NAME,
    OBS_THEME_FILE_REFRESH_MS,
    RECONNECT_INTERVAL_MS,
    REQUEST_TIMEOUT_MS,
    VIEW_RESUME_DELAY_MS,
} from '__utils/consts';
import {fetchDevObsConnection} from '__utils/dev/fetchDevObsConnection';
import {MockObsSimulator} from '__utils/mock/MockObsSimulator';
import {buildRequests} from '__utils/requests/buildRequests';
import {getObsVersion} from '__utils/requests/getObsVersion';
import {getSceneCollection} from '__utils/requests/getSceneCollection';
import {ProfileParameterQueue} from '__utils/requests/ProfileParameterQueue';
import {hasSucceeded} from '__utils/requests/results/hasSucceeded';
import {StatsTracker} from '__utils/stats/StatsTracker';
import {discoverTargets} from '__utils/targets/discoverTargets';
import {getCardKeyRenames} from '__utils/targets/getCardKeyRenames';
import {hasStreamOutput} from '__utils/targets/hasStreamOutput';

import {storageService} from './storageService';

const {
    Hello,
    Identify,
    Identified,
    Event,
    RequestBatch,
    RequestBatchResponse,
} = ObsOpCodeEnum;

const {CurrentSceneCollectionChanging, CurrentSceneCollectionChanged} = ObsEventTypeEnum;

const {GetProfileParameter, GetStats} = ObsRequestTypeEnum;

const {
    Connecting,
    Closed,
    NeedPassword,
    WrongPassword,
} = ConnectionStatusEnum;

const {
    Rejected,
    NoConnection,
    Accepted,
} = PasswordChangeResultEnum;

class ObsConnectionService {
    private socket: Nullable<WebSocket> = null;

    private reconnectTimer: Nullable<number> = null;

    private pollTimer: Nullable<number> = null;

    private inFlight: Nullable<InFlightBatchDto> = null;

    private isIdentified = false;

    private isMockAnswering = false;

    private requestId = 0;

    private pollIndex = 0;

    private targetsSignature: Nullable<string> = null;

    private password = storageService.loadPassword();

    private passwordChange: Nullable<PasswordChangeDto> = null;

    private simulator: Nullable<MockObsSimulator> = null;

    private themeFileLoadedAt = 0;

    private pendingRequests: ObsRequestDto[] = [];

    private collectionSwitchStartedAt: Nullable<number> = null;

    private isCollectionSwitchFinished = false;

    private isViewPaused = false;

    private viewResumeTimer: Nullable<number> = null;

    private pausedView: Nullable<StatsViewDto> = null;

    private pausedHardware: Nullable<HardwareDto> = null;

    private readonly tracker = new StatsTracker();

    private readonly profileParameters = new ProfileParameterQueue();

    private readonly bridgeWatch = new BridgeWatch();

    start = async () => {
        if (process.env.IS_DEV_SERVER) {
            const connection = await fetchDevObsConnection();

            if (connection) {
                commonActions.settings.setPort(connection.port);
                this.password = connection.password;
            }
        }

        this.connect();
    };

    stop = () => {
        this.passwordChange && this.finishPasswordChange(NoConnection);

        this.disconnect();
    };

    logIn = (port: number, password: string) => {
        commonActions.settings.setPort(port);
        this.password = password;

        this.reconnect();
    };

    changePassword = (password: string) => new Promise<PasswordChangeResultEnum>(resolve => {
        this.passwordChange && this.finishPasswordChange(NoConnection);

        this.passwordChange = {password, resolve};

        this.reconnect();
    });

    setMockEnabled = (isEnabled: boolean) => {
        commonActions.settings.setIsMockEnabled(isEnabled);

        this.reconnect();
    };

    setPort = (port: number) => {
        commonActions.settings.setPort(port);

        this.reconnect();
    };

    resetStats = () => {
        commonActions.stats.setView(this.tracker.resetGraphs());
    };

    pauseView = () => {
        this.clearViewResumeTimer();
        this.isViewPaused = true;
    };

    resumeView = () => {
        this.clearViewResumeTimer();
        this.viewResumeTimer = window.setTimeout(this.flushPausedView, VIEW_RESUME_DELAY_MS);
    };

    setProfileParameter = (parameter: ProfileParameterKeyDto, parameterValue: string) => {
        this.profileParameters.push(parameter, parameterValue);
        this.poll();
    };

    sendRequest = (request: ObsRequestDto) => {
        this.pendingRequests.push(request);
        this.poll();
    };

    private reconnect = () => {
        this.disconnect();
        this.connect();
    };

    private connect = () => {
        this.clearReconnectTimer();

        const state = getStore();

        if (settingsSelector(state).isMockEnabled) {
            this.connectMock();

            return;
        }

        connectionSelector(state).status !== Closed && commonActions.connection.setStatus(Connecting);

        const socket = new WebSocket(`ws://127.0.0.1:${settingsSelector(state).port}`, OBS_WEBSOCKET_PROTOCOL);

        socket.onmessage = ({data}: MessageEvent<string>) => {
            void this.handleMessage(socket, data);
        };

        socket.onclose = ({code}) => this.onClose(socket, code);

        this.socket = socket;
    };

    private disconnect = () => {
        this.clearReconnectTimer();

        this.simulator = null;

        const {socket} = this;
        this.socket = null;

        if (socket) {
            socket.onmessage = null;
            socket.onclose = null;
            socket.close();
        }

        this.onDisconnected();
        this.clearStats();
    };

    private clearStats = () => {
        this.tracker.reset();

        commonActions.stats.reset();
    };

    private suspendStats = () => {
        this.tracker.suspend(performance.now());

        commonActions.stats.resetHardware();

        this.advanceView();
        this.pollTimer = window.setInterval(this.advanceView, POLL_INTERVAL_MS);
    };

    private advanceView = () => {
        this.showView(this.tracker.advance(performance.now()));
    };

    private onDisconnected = () => {
        this.stopPolling();

        this.bridgeWatch.reset();
        commonActions.update.resetBridge();
        commonActions.connection.setSceneCollection(null);
        commonActions.connection.setIsSwitchingCollection(false);

        this.collectionSwitchStartedAt = null;
        this.isCollectionSwitchFinished = false;
        this.isIdentified = false;
        this.pausedHardware = null;
        this.pausedView = null;
        this.pendingRequests = [];
        this.profileParameters.clear();
    };

    private onClose = (socket: WebSocket, code: number) => {
        if (socket !== this.socket) {
            return;
        }

        this.socket = null;
        this.onDisconnected();

        commonActions.connection.setLastCloseCode(code);

        if (code === AUTHENTICATION_FAILED_CLOSE_CODE && this.passwordChange) {
            this.clearStats();
            this.finishPasswordChange(Rejected);
            this.connect();

            return;
        }

        this.passwordChange && this.finishPasswordChange(NoConnection);

        if (code === AUTHENTICATION_FAILED_CLOSE_CODE) {
            this.clearStats();

            storageService.savePassword(null);
            this.password = null;

            commonActions.connection.setStatus(WrongPassword);

            return;
        }

        this.waitForReconnect();
    };

    private waitForReconnect = () => {
        this.suspendStats();

        commonActions.connection.setStatus(Closed);
        commonActions.connection.setReconnectAt(Date.now() + RECONNECT_INTERVAL_MS);

        this.reconnectTimer = window.setTimeout(this.connect, RECONNECT_INTERVAL_MS);
    };

    private handleMessage = async (socket: WebSocket, data: string) => {
        try {
            await this.onMessage(socket, JSON.parse(data) as ObsMessageDto);
        } catch (error) {
            socket === this.socket && socket.close();

            throw error;
        }
    };

    private onMessage = async (socket: WebSocket, {op: opCode, d: data}: ObsMessageDto) => {
        switch (opCode) {
            case Hello: {
                const identify: Record<string, unknown> = {
                    rpcVersion: OBS_RPC_VERSION,
                    eventSubscriptions: CONFIG_EVENT_SUBSCRIPTION,
                };

                const password = this.passwordChange?.password ?? this.password;

                if (data.authentication) {
                    if (!password) {
                        this.disconnect();

                        commonActions.connection.setStatus(NeedPassword);

                        return;
                    }

                    identify.authentication = await getAuthString(password, data.authentication.salt, data.authentication.challenge);
                }

                socket === this.socket && socket.send(JSON.stringify({op: Identify, d: identify}));
                break;
            }

            case Identified:
                this.passwordChange && this.finishPasswordChange(Accepted);
                this.password && storageService.savePassword(this.password);

                commonActions.connection.setStatus(ConnectionStatusEnum.Identified);

                this.isIdentified = true;
                this.startPolling();
                break;

            case Event:
                this.onEvent(data.eventType, data.eventData);
                break;

            case RequestBatchResponse: {
                const {inFlight} = this;

                if (inFlight && inFlight.id === data.requestId) {
                    this.inFlight = null;
                    this.onBatchResults(inFlight.requests, data.results);
                }

                break;
            }

            default:
                break;
        }
    };

    private startPolling = () => {
        this.stopPolling();

        this.pollIndex = 0;

        this.poll();
        this.pollTimer = window.setInterval(this.poll, POLL_INTERVAL_MS);
    };

    private connectMock = () => {
        if (!this.simulator) {
            this.simulator = new MockObsSimulator();

            commonActions.settings.resetCardPlatform(this.simulator.sharedServerCardKey);
        }

        if (this.simulator.isConnectionLost()) {
            this.loseMockConnection();

            return;
        }

        commonActions.connection.setStatus(ConnectionStatusEnum.Identified);

        this.isIdentified = true;
        this.startPolling();
    };

    private loseMockConnection = () => {
        this.onDisconnected();

        commonActions.connection.setLastCloseCode(ABNORMAL_CLOSE_CODE);

        this.waitForReconnect();
    };

    private stopPolling = () => {
        this.pollTimer !== null && window.clearInterval(this.pollTimer);
        this.pollTimer = null;
        this.inFlight = null;
    };

    private poll = () => {
        const now = performance.now();

        if (this.simulator) {
            if (!this.isIdentified || this.isMockAnswering) {
                return;
            }

            if (this.simulator.isConnectionLost()) {
                this.loseMockConnection();

                return;
            }

            const requests = this.buildBatch();

            this.isMockAnswering = true;

            try {
                this.onBatchResults(requests, this.simulator.answer(requests));
            } finally {
                this.isMockAnswering = false;
            }

            this.reloadThemeFile(now);

            return;
        }

        if (!this.socket || !this.isIdentified || (this.inFlight && now - this.inFlight.since < REQUEST_TIMEOUT_MS)) {
            return;
        }

        const id = String(++this.requestId);
        const requests = this.buildBatch();

        this.inFlight = {
            id,
            since: now,
            requests,
        };

        const message: ObsMessageDto = {
            op: RequestBatch,
            d: {
                requestId: id,
                haltOnFailure: false,
                requests,
            },
        };

        this.socket.send(JSON.stringify(message));
    };

    private onBatchResults = (requests: ObsRequestDto[], results: ObsRequestResultDto[]) => {
        const now = performance.now();
        const answers = requests.map((request, index) => ({request, result: results[index]}));
        const pairs = this.bridgeWatch.dropStaleData(answers, now);
        const discovered = discoverTargets(pairs);
        const targetsSignature = getTargetsSignature(pairs);
        const isDiscoveryNeeded = !discovered && targetsSignature !== null && targetsSignature !== this.targetsSignature;

        this.targetsSignature = targetsSignature;

        if (discovered && !isEqual(discovered, statsSelector(getStore()).targets)) {
            const cardKeyRenames = getCardKeyRenames(discovered, settingsSelector(getStore()));

            if (!isEmpty(cardKeyRenames)) {
                commonActions.settings.renameCards(cardKeyRenames);
            }

            commonActions.stats.setTargets(discovered);
        }

        if (!statsSelector(getStore()).hasStreamStarted && hasStreamOutput(pairs)) {
            commonActions.stats.setStreamStarted();
        }

        this.updateSceneCollection(getSceneCollection(pairs));
        this.finishCollectionSwitch(pairs);

        if (hasSucceeded(pairs, GetProfileParameter)) {
            const {sceneCollection} = connectionSelector(getStore());
            this.showHardware(getHardware(pairs, sceneCollection));
            this.updateObsTheme(getObsTheme(pairs, sceneCollection));

            const bridgeUpdate = getBridgeUpdate(pairs, sceneCollection);

            const isBridgeMissing = this.bridgeWatch.checkMissing(pairs, bridgeUpdate !== null, now);
            const update = updateSelector(getStore());

            if (!isEqual(bridgeUpdate, update.bridge)) {
                commonActions.update.setBridge(bridgeUpdate);
            }

            if (isBridgeMissing !== update.isBridgeMissing) {
                commonActions.update.setIsBridgeMissing(isBridgeMissing);
            }
        }

        const obsVersion = getObsVersion(pairs);

        if (obsVersion && !isEqual(obsVersion, connectionSelector(getStore()).obsVersion)) {
            commonActions.connection.setObsVersion(obsVersion);
        }

        this.showView(this.tracker.ingest(statsSelector(getStore()).targets, pairs, now));

        if (isDiscoveryNeeded) {
            this.pollIndex = 0;
            this.poll();
        }
    };

    private flushPausedView = () => {
        this.viewResumeTimer = null;
        this.isViewPaused = false;

        if (this.pausedHardware) {
            commonActions.stats.setHardware(this.pausedHardware);
        }

        if (this.pausedView) {
            commonActions.stats.setView(this.pausedView);
        }

        this.pausedHardware = null;
        this.pausedView = null;
    };

    private showView = (view: StatsViewDto) => {
        if (this.isViewPaused) {
            this.pausedView = view;

            return;
        }

        commonActions.stats.setView(view);
    };

    private showHardware = (hardware: HardwareDto) => {
        if (this.isViewPaused) {
            this.pausedHardware = hardware;

            return;
        }

        commonActions.stats.setHardware(hardware);
    };

    private reloadThemeFile = (now: number) => {
        if (location.protocol !== FILE_PROTOCOL || now - this.themeFileLoadedAt < OBS_THEME_FILE_REFRESH_MS) {
            return;
        }

        this.themeFileLoadedAt = now;

        const script = document.createElement('script');
        script.src = `${OBS_THEME_FILE_NAME}?${Date.now()}`;

        script.onload = () => {
            script.remove();
            this.updateObsTheme(parseObsTheme(window.STREAMOSCOPE_OBS_THEME));
        };

        script.onerror = () => script.remove();

        document.head.append(script);
    };

    private updateObsTheme = (obsTheme: Nullable<ObsThemeDto>) => {
        if (obsTheme === null || isEqual(obsTheme, connectionSelector(getStore()).obsTheme)) {
            return;
        }

        commonActions.connection.setObsTheme(obsTheme);
        storageService.saveObsTheme(obsTheme);
    };

    private updateSceneCollection = (sceneCollection: Nullable<string>) => {
        if (sceneCollection === null) {
            return;
        }

        const previousCollection = connectionSelector(getStore()).sceneCollection;

        if (sceneCollection === previousCollection) {
            return;
        }

        previousCollection !== null && this.forgetBridge();

        commonActions.connection.setSceneCollection(sceneCollection);
    };

    private onEvent = (eventType: string, eventData: Nullable<ObsSceneCollectionEventDto>) => {
        if (eventType === CurrentSceneCollectionChanging) {
            this.collectionSwitchStartedAt = Date.now();
            this.isCollectionSwitchFinished = false;

            commonActions.connection.setIsSwitchingCollection(true);
            this.forgetBridge();

            return;
        }

        if (eventType === CurrentSceneCollectionChanged) {
            this.isCollectionSwitchFinished = true;

            this.updateSceneCollection(eventData?.sceneCollectionName ?? null);
        }
    };

    private forgetBridge = () => {
        this.bridgeWatch.resetMissing();
        commonActions.update.resetBridge();
    };

    private finishCollectionSwitch = (pairs: RequestResultPairDto[]) => {
        const {collectionSwitchStartedAt} = this;

        if (collectionSwitchStartedAt === null) {
            return;
        }

        const isAnswered = hasSucceeded(pairs, GetStats);
        const isTimedOut = Date.now() - collectionSwitchStartedAt > COLLECTION_SWITCH_TIMEOUT_MS;

        if ((this.isCollectionSwitchFinished && isAnswered) || isTimedOut) {
            this.collectionSwitchStartedAt = null;
            this.isCollectionSwitchFinished = false;

            commonActions.connection.setIsSwitchingCollection(false);
        }
    };

    private finishPasswordChange = (result: PasswordChangeResultEnum) => {
        const {passwordChange} = this;

        if (!passwordChange) {
            return;
        }

        this.passwordChange = null;

        if (result === Accepted) {
            this.password = passwordChange.password;
        }

        passwordChange.resolve(result);
    };

    private buildBatch = (): ObsRequestDto[] => {
        const requests: ObsRequestDto[] = [
            ...buildRequests(statsSelector(getStore()).targets, this.pollIndex++ % DISCOVERY_EVERY_POLLS === 0),
            ...this.pendingRequests,
            ...this.profileParameters.takeDue(performance.now()),
        ];

        this.pendingRequests = [];

        return requests;
    };

    private clearReconnectTimer = () => {
        this.reconnectTimer !== null && window.clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
    };

    private clearViewResumeTimer = () => {
        this.viewResumeTimer !== null && window.clearTimeout(this.viewResumeTimer);
        this.viewResumeTimer = null;
    };
}

export const obsConnectionService = new ObsConnectionService();

import.meta.webpackHot?.decline();
