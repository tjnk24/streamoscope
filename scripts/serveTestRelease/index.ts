import fs from 'node:fs';
import http from 'node:http';
import type {OutgoingHttpHeaders} from 'node:http';
import path from 'node:path';

import {buildLatestRelease} from './buildLatestRelease.ts';
import {
    BROKEN_SIGNATURE_FLAG,
    COMPATIBILITY_FILE_NAME,
    CORS_HEADERS,
    DOWNLOAD_PATH_PATTERN,
    JSON_HEADERS,
    LATEST_RELEASE_PATH,
    PACKAGE_SIGNATURE_SUFFIX,
    RELEASES_PATH,
    TEST_RELEASE_HOST,
    TEST_RELEASE_ORIGIN,
    TEST_RELEASE_PORT,
    TEXT_HEADERS,
    USAGE,
} from './consts.ts';

const [releaseDirectory] = process.argv.slice(2).filter(argument => !argument.startsWith('--'));

if (!releaseDirectory || !fs.existsSync(path.join(releaseDirectory, COMPATIBILITY_FILE_NAME))) {
    throw new Error(USAGE);
}

const isSignatureBroken = process.argv.includes(BROKEN_SIGNATURE_FLAG);

const server = http.createServer((request, response) => {
    const {pathname} = new URL(request.url ?? '/', TEST_RELEASE_ORIGIN);
    response.on('finish', () => console.log(`${request.method} ${pathname} -> ${response.statusCode}`));

    if (request.method === 'OPTIONS') {
        response.writeHead(204, CORS_HEADERS).end();

        return;
    }

    if (pathname === LATEST_RELEASE_PATH || pathname === RELEASES_PATH) {
        const release = buildLatestRelease(releaseDirectory, TEST_RELEASE_ORIGIN);

        const releaseBody = pathname === RELEASES_PATH ? [release] : release;
        response.writeHead(200, JSON_HEADERS).end(JSON.stringify(releaseBody));

        return;
    }

    if (pathname === '/') {
        response.writeHead(200, TEXT_HEADERS).end(`Test release from ${path.resolve(releaseDirectory)}\n`);

        return;
    }

    const [, , fileName] = DOWNLOAD_PATH_PATTERN.exec(pathname) ?? [];

    const servedName = isSignatureBroken && fileName?.endsWith(PACKAGE_SIGNATURE_SUFFIX)
        ? `${COMPATIBILITY_FILE_NAME}.minisig`
        : fileName;

    const filePath = servedName && path.join(releaseDirectory, servedName);

    if (!filePath || !fs.existsSync(filePath)) {
        response.writeHead(404, CORS_HEADERS).end();

        return;
    }

    const fileHeaders: OutgoingHttpHeaders = {
        ...CORS_HEADERS,
        'Content-Length': fs.statSync(filePath).size,
    };

    response.writeHead(200, fileHeaders);
    fs.createReadStream(filePath).pipe(response);
});

server.listen(TEST_RELEASE_PORT, TEST_RELEASE_HOST, () => {
    console.log(`Test release ${isSignatureBroken ? 'with a broken package signature ' : ''}at ${TEST_RELEASE_ORIGIN}`);
});
