import type {
    Configuration,
    DevServer,
    DevServerMiddlewareHandler,
} from '@rspack/core';
import dotenv from 'dotenv';

import {DEFAULT_PORT} from '../consts.ts';
import type {DevRouteOptions} from '../types.ts';

import {createDevRoute} from './devServer/createDevRoute.ts';
import {clearDevJournal} from './devServer/devJournal/clearDevJournal.ts';
import {openDevJournalFolder} from './devServer/devJournal/openDevJournalFolder.ts';
import {writeDevJournal} from './devServer/devJournal/writeDevJournal.ts';
import {serveObsConnection} from './devServer/serveObsConnection.ts';

export const initDevServer = () => (rspackConfig: Configuration): Configuration => {
    dotenv.config({quiet: true});

    const devServer: DevServer = {
        static: {
            directory: 'build',
        },
        liveReload: true,
        host: 'localhost',
        open: ['/'],
        port: process.env.PORT || DEFAULT_PORT,
        setupMiddlewares: middlewares => {
            clearDevJournal();

            const obsConnectionRoute: DevRouteOptions = {
                method: 'GET',
                path: '/dev/obs-connection',
                handler: serveObsConnection,
            };

            const journalRoute: DevRouteOptions = {
                method: 'POST',
                path: '/dev/journal',
                handler: writeDevJournal,
            };

            const journalFolderRoute: DevRouteOptions = {
                method: 'POST',
                path: '/dev/journal/open-folder',
                handler: openDevJournalFolder,
            };

            const devRoutes: DevServerMiddlewareHandler[] = [
                createDevRoute(obsConnectionRoute),
                createDevRoute(journalRoute),
                createDevRoute(journalFolderRoute),
            ];

            return [...devRoutes, ...middlewares];
        },
        hot: true,
        client: {
            logging: 'warn',
            overlay: false,
        },
    };

    return Object.assign(rspackConfig, {devServer});
};
