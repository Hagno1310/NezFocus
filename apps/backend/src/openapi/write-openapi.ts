import { writeFileSync } from 'node:fs';
import { openApiDocument } from '@nezfocus/shared/openapi';
import { OPENAPI_FILE, openApiJson } from './openapi-file.js';

// `pnpm --filter backend openapi`: SRS 9.6 DoD 2, the file the report and CI read.
writeFileSync(OPENAPI_FILE, openApiJson(openApiDocument()));
console.log(`wrote ${OPENAPI_FILE}`);
