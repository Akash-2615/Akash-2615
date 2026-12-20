/**
 * schema.mjs — Validates github-stats JSON against data/schema.json using ajv.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.resolve(__dirname, '../../../data/schema.json');

let compiledValidator = null;

export function getValidator() {
  if (!compiledValidator) {
    const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
    const ajv = new Ajv({ allErrors: true, strict: false });
    compiledValidator = ajv.compile(schema);
  }
  return compiledValidator;
}

export function validateTelemetryData(data) {
  const validate = getValidator();
  const valid = validate(data);
  if (!valid) {
    const errs = (validate.errors || []).map((e) => `${e.instancePath || '/'} ${e.message}`).join('; ');
    throw new Error(`Schema validation failed: ${errs}`);
  }
  return true;
}
