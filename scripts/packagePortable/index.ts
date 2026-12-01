import fs from 'node:fs';
import path from 'node:path';

import {ensureMinisign} from '../buildInstaller/ensureMinisign.ts';
import {assertPackageExists} from '../common/assertPackageExists.ts';
import {
    PACKAGE_DIRECTORY,
    ROOT_DIRECTORY,
    VERSION,
} from '../common/consts.ts';
import {renderReadme} from '../common/renderReadme.ts';

import {PORTABLE_DIRECTORY, PORTABLE_README_TEMPLATE_PATH} from './consts.ts';
import type {InstallLayoutDto} from './InstallLayoutDto.ts';
import {writeInstallLayout} from './writeInstallLayout.ts';

assertPackageExists();

const minisignPath = await ensureMinisign();

const portableLayout: InstallLayoutDto = {
    packageDirectory: PACKAGE_DIRECTORY,
    installDirectory: PORTABLE_DIRECTORY,
    version: VERSION,
    minisignPath,
};

fs.rmSync(PORTABLE_DIRECTORY, {recursive: true, force: true});
writeInstallLayout(portableLayout);
renderReadme(PORTABLE_README_TEMPLATE_PATH, PORTABLE_DIRECTORY);
fs.copyFileSync(path.join(ROOT_DIRECTORY, 'LICENSE'), path.join(PORTABLE_DIRECTORY, 'LICENSE'));

console.log(`Packaged ${path.relative(ROOT_DIRECTORY, PORTABLE_DIRECTORY)}`);
