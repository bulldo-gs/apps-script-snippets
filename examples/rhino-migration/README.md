# Rehearse an Apps Script migration from Rhino to V8

A script can parse and still return the wrong year. This exercise separates the two checks using two counts and a fixed date. It needs Node.js for the local check and a scratch Apps Script project for the Google execution. The local checker uses Node's built-in modules and reads only the files you name.

## Check a local file

In this folder run:

```sh
node v8-syntax-check.mjs Code.gs
```

Expect `PARSED "Code.gs"`. To check an exported clasp project, add its .gs or .js paths as separate arguments. Quote names containing spaces. Each file is parsed independently. The checker never runs its top-level code. Exit status is 0 if every file parses, 1 for a syntax failure, and 2 when a path or input is invalid.

In a separate scratch file named Old.gs, try this legacy loop:

```text
function oldCounts() {
  for each (var count in {queued: 0, ready: 4}) {}
}
```

Run `node v8-syntax-check.mjs Old.gs Code.gs`. Expect a syntax error on line 2 of Old.gs and a pass for Code.gs. Leave Old.gs outside your real project.

## Check the result in Apps Script

Paste only the contents of Code.gs into a scratch project with V8 enabled. Run migrationCheck and read the execution log. It should show `0, 4 | 2026`. Change getFullYear() to getYear(), save and run again. It should now show `0, 4 | 126`. Both versions parse. Restore getFullYear().

An existing project also needs a test of the services it calls, its trigger owner and any deployed version its callers use. Keep its original time zone, scopes and dependencies when changing the runtime setting.

[Walkthrough and deployment checks](https://bulldo.gs/switch-from-rhino-to-v8-runtime-apps-script/) · [Google’s migration guide](https://developers.google.com/apps-script/guides/v8-runtime/migration)
