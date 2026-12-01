# Silent function override rehearsal v1

Node.js 18+. Download v8-function-names.mjs beside the extracted folders.
From collision/, run:

    node ../v8-function-names.mjs Alpha.gs Beta.gs

The advisory reports insertColumn in both files at line 1. Repeat in fixed/:
zero repeated names. These fictional functions only return labels. Review the
call sites and intended behavior before renaming anything in your own export.
The checker never executes, uploads or rewrites project code. It uses Acorn
8.16.0 (MIT, license embedded) to inspect Program-level function declarations.
Function/block locals, comments and strings are excluded. Dynamic assignments,
function expressions, libraries, trigger configuration and Apps Script runtime
or file load order are outside scope. Use Apps Script symbol navigation to
inspect declarations manually. No chosen override winner is asserted.

Repeated names are advisory, exit 0. Syntax errors exit 1; input errors exit 2.
A failed input suppresses the inventory to avoid a misleading partial report.
The existing v8-syntax-check.mjs remains a separate compile-only syntax check;
function redeclarations can be valid syntax. This advisory is not a replacement.

Source: bulldo.gs. Original fixtures: MIT, copyright 2026 QuasiLife.
Parser: https://github.com/acornjs/acorn
Language: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function#redeclarations

## Get the complete local exercise

Download [function-overrides.zip](function-overrides.zip), extract it, then run
the commands above. The archive includes the parser and both checkers, so no npm
install or network access is required. The guide also offers the [standalone
advisory](https://bulldo.gs/downloads/v8-function-names.mjs).

To compare syntax truth in collision/:

    node ../v8-syntax-check.mjs --project Alpha.gs Beta.gs

Expected: PROJECT PARSED (2 files), exit 0. Then the advisory locates both names,
also exit 0. A parse success does not establish Apps Script runtime correctness.
[Canonical troubleshooting guide](https://bulldo.gs/fix-identifier-already-declared-apps-script/).
