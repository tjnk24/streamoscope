import path from 'node:path';

import {PACKAGE_DIRECTORY, ROOT_DIRECTORY} from '../common/consts.ts';
import {renderReadme} from '../common/renderReadme.ts';

import {buildCompatibility} from './buildCompatibility/index.ts';
import {README_TEMPLATE_PATH} from './consts.ts';
import {copyReleaseFiles} from './copyReleaseFiles.ts';
import {writeCompatibility} from './writeCompatibility.ts';

const compatibility = buildCompatibility();

copyReleaseFiles();
renderReadme(README_TEMPLATE_PATH, PACKAGE_DIRECTORY);

const compatibilityJson = writeCompatibility(compatibility);

console.log(`Packaged ${path.relative(ROOT_DIRECTORY, PACKAGE_DIRECTORY)}`);
console.log(compatibilityJson);
