import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAll } from './render/index.mjs';

const inputArg = process.argv.find((a) => a.startsWith('--input='));
const outArg = process.argv.find((a) => a.startsWith('--out='));

const res = await renderAll({
  inputPath: inputArg ? inputArg.slice('--input='.length) : undefined,
  outDir: outArg ? outArg.slice('--out='.length) : undefined,
});

console.log(`[render] Generated ${res.count} SVGs in ${path.relative(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), res.destDir)}`);
