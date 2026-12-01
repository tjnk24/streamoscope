import fs from 'node:fs';
import path from 'node:path';

import {ensureMinisign} from '../../buildInstaller/ensureMinisign.ts';
import {INHERITED_OUTPUT, VERSION} from '../../common/consts.ts';
import {runOrThrow} from '../../common/runOrThrow.ts';
import type {InstallLayoutDto} from '../../packagePortable/InstallLayoutDto.ts';
import {writeInstallLayout} from '../../packagePortable/writeInstallLayout.ts';
import {
    DATA_DIRECTORY,
    INSTALL_DIRECTORY,
    LOCAL_APP_DATA_DIRECTORY,
    OBS_DIRECTORY,
    POWERSHELL_ARGUMENTS,
    PROJECT_COPY_DIRECTORY,
} from '../consts.ts';

import {copyProject} from './copyProject.ts';
import {packageTestRelease} from './packageTestRelease.ts';
import {removeProjectCopy} from './removeProjectCopy.ts';

export const installCurrentVersion = async () => {
    copyProject(VERSION);

    const standLayout: InstallLayoutDto = {
        packageDirectory: packageTestRelease(PROJECT_COPY_DIRECTORY, VERSION),
        installDirectory: INSTALL_DIRECTORY,
        version: VERSION,
        minisignPath: await ensureMinisign(),
    };

    fs.rmSync(LOCAL_APP_DATA_DIRECTORY, {recursive: true, force: true});
    fs.mkdirSync(DATA_DIRECTORY, {recursive: true});
    writeInstallLayout(standLayout);
    removeProjectCopy();

    const configureArguments: string[] = [
        ...POWERSHELL_ARGUMENTS,
        '-File',
        path.join(INSTALL_DIRECTORY, 'versions', VERSION, 'configure-obs.ps1'),
        '-Mode',
        'Install',
        '-InstallDirectory',
        INSTALL_DIRECTORY,
        '-ObsDirectory',
        OBS_DIRECTORY,
        '-DataDirectory',
        DATA_DIRECTORY,
    ];

    const failureMessage = `configure-obs.ps1 failed, see ${path.join(DATA_DIRECTORY, 'configure-obs.log')}`;

    runOrThrow('powershell.exe', configureArguments, INHERITED_OUTPUT, failureMessage);

    console.log(`Installed ${VERSION} into ${INSTALL_DIRECTORY}`);
};
