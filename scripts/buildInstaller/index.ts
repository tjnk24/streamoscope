import path from 'node:path';

import {getBuildLabel} from '../../rspack/init/getBuildLabel.ts';
import {assertPackageExists} from '../common/assertPackageExists.ts';
import {
    INHERITED_OUTPUT,
    PACKAGE_DIRECTORY,
    RELEASE_DIRECTORY,
    ROOT_DIRECTORY,
    VERSION,
} from '../common/consts.ts';
import {runOrThrow} from '../common/runOrThrow.ts';

import {ensureMinisign} from './ensureMinisign.ts';
import {findCompiler} from './findCompiler.ts';
import {stageTestUpdater} from './stageTestUpdater.ts';

assertPackageExists();

const minisign = await ensureMinisign();

const testServer = process.env.TEST_UPDATE_SERVER;
const testPublicKey = process.env.TEST_UPDATE_PUBLIC_KEY;

if (testServer && !testPublicKey) {
    throw new Error('TEST_UPDATE_SERVER is set without TEST_UPDATE_PUBLIC_KEY');
}

if (testServer && testPublicKey) {
    stageTestUpdater(testServer, testPublicKey);
}

const buildLabel = getBuildLabel();
const setupName = buildLabel ? `streamoscope-setup-${VERSION}-local` : `streamoscope-setup-${VERSION}`;

const compilerArguments: string[] = [
    '/Qp',
    `/DAppVersion=${VERSION}`,
    `/DSetupName=${setupName}`,
    ...(buildLabel ? [`/DBuildLabel=${buildLabel}`] : []),
    `/DPackageDir=${PACKAGE_DIRECTORY}`,
    `/DMinisignPath=${minisign}`,
    `/DOutputDir=${RELEASE_DIRECTORY}`,
    path.join(ROOT_DIRECTORY, 'installer', 'streamoscope.iss'),
];

runOrThrow(findCompiler(), compilerArguments, INHERITED_OUTPUT, 'Inno Setup failed');

if (testServer) {
    console.log(`TEST BUILD: the dock and the updater take releases from ${testServer}`);
}

if (buildLabel) {
    console.log(`LOCAL BUILD ${buildLabel}: not a release, only the release workflow builds one from a tag`);
}

console.log(`Built ${path.relative(ROOT_DIRECTORY, path.join(RELEASE_DIRECTORY, `${setupName}.exe`))}`);
