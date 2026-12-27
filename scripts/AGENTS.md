# scripts

<!-- agents-index:begin -->
## Index

### `build-client.mjs`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `CliError.constructor` | 45-49 | `message, exitCode = 1` | Cria o erro com a mensagem e o código de saída. |
| `parseArgs` | 58-95 | `argv` | Parse the command line arguments. |
| `applyOption` | 98-101 | `options, name, value` | Store one parsed option on the options object. |
| `packageRoot` | 104-113 | `start` | Nearest directory containing package.json, starting from a path. |
| `resolveEsbuild` | 123-151 | `cwd = process.cwd(), entryPath` | Resolve esbuild from the target project of the entry file, cwd, script directory or a sibling dsh-skills checkout. |
| `wrapClient` | 160-175 | `code, id` | Wrap a CommonJS bundle text in the lazy-CJS module loader registration. |
| `packageNameOf` | 178-182 | `specifier` | Package name of an import specifier, keeping the scope. |
| `inputPackage` | 185-192 | `input` | Package name extracted from a metafile input path. |
| `verifyBundle` | 200-242 | `{ wrapped, id, metafile, externals }` | Verify the emitted registration and that configured externals stayed external. |
| `buildClient` | 250-294 | `{ entry, out, id, externals, check, cwd = process.cwd() }` | Build the wrapped client bundle in memory and write or compare it. |
| `main` | 302-333 | `argv = process.argv.slice(2)` | Run the CLI and return the process exit code. |
<!-- agents-index:end -->
