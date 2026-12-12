
import fs from 'node:fs';
import YAML from 'yaml';

const d = YAML.parse(fs.readFileSync('./docs/openapi.yaml', 'utf8'));

const refs = [];
const ids = [];
const methods = ['get', 'post', 'put', 'patch', 'delete'];

let operationCount = 0;
let missingOperationIds = 0;
let missingPathParameters = 0;

function walk(value, path = '') {
    if (!value || typeof value !== 'object') return;

    if (value.$ref?.startsWith('#/components/schemas/')) {
        refs.push([path, value.$ref]);
    }

    for (const [key, item] of Object.entries(value)) {
        if (key !== '$ref') {
            walk(item, path + '/' + key);
        }
    }
}

for (const [path, item] of Object.entries(d.paths || {})) {
    for (const [method, op] of Object.entries(item)) {
        if (!methods.includes(method)) continue;

        operationCount++;

        if (op.operationId) {
            ids.push(op.operationId);
        } else {
            missingOperationIds++;
            console.log(
                'MISSING OPERATION ID:',
                method.toUpperCase(),
                path
            );
        }

        walk(op, path + '/' + method);

        for (const match of path.matchAll(/\{([^}]+)\}/g)) {
            const found = (op.parameters || []).some(
                p => p.in === 'path' &&
                    p.name === match[1] &&
                    p.required
            );

            if (!found) {
                missingPathParameters++;
                console.log(
                    'MISSING PATH PARAMETER:',
                    method.toUpperCase(),
                    path,
                    match[1]
                );
            }
        }
    }
}

const missing = refs.filter(
    ([path, ref]) =>
        !d.components.schemas[ref.split('/').at(-1)]
);

const duplicates = ids.filter(
    (id, index) => ids.indexOf(id) !== index
);

console.log('\n--- OPENAPI VALIDATION ---');
console.log('OpenAPI version:', d.openapi);
console.log('Paths:', Object.keys(d.paths || {}).length);
console.log('Total operations:', operationCount);
console.log('Operations with IDs:', ids.length);
console.log('Missing operation IDs:', missingOperationIds);
console.log('Schemas:', Object.keys(d.components.schemas || {}).length);
console.log('Broken schema references:', missing.length);
console.log('Duplicate operation IDs:', [...new Set(duplicates)]);
console.log('Missing path parameters:', missingPathParameters);

if (missing.length) {
    console.log('Missing references:', missing);
}
