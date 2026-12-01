# Check the files in a client’s Apps Script handoff

A Sheets sidebar can still appear in a three-file upload after the menu that opens it has disappeared. In the [editable practice project](https://bulldo.gs/docs/#clasp-file-layout), a local Node test takes the menu’s place. This Git hook runs Google’s local file preview against the list of files your client expects. You can reuse the hook in a second client repository with a different inventory.

## Try the practice project

Install Python 3, [pre-commit](https://pre-commit.com/#install), Node.js 20+ and Google’s CLI (`npm install --global @google/clasp@3.4.1`). Check that `clasp --version` prints `3.4.1`. The hook uses the executable on your PATH.

Extract the practice ZIP above in a Git working directory so the project lives at `clasp-layout/`. Save this reviewed list as `client-files.json` at the Git root.

```json
["appsscript.json", "src/ui/Menu.gs", "src/ui/Sidebar.html"]
```

Add this repository entry to `.pre-commit-config.yaml` at the Git root. If the file already has a `repos:` list, append the entry there.

```yaml
repos:
  - repo: https://github.com/bulldo-gs/apps-script-snippets
    rev: clasp-handoff-v1.0.0
    hooks:
      - id: clasp-handoff
        args: [clasp-layout, client-files.json]
```

Run `pre-commit run clasp-handoff --all-files --verbose`. The healthy fixture reports three verified files. In a disposable copy replace `clasp-layout/.claspignore` with `clasp-layout/mixed-tree.claspignore` and run it again. It names the missing `src/ui/Menu.gs` and the unexpected `tests/local-runner.js`. Restore the original rules and rerun before enabling the hook with `pre-commit install`.

## Reuse it with another client

Point the first argument at that client’s clasp project and the second at their reviewed JSON inventory. Use `.` when the clasp project is at the Git root. Both arguments are relative to the Git root. Each inventory entry matches a path in that project's `filesToPush` preview. Review new, moved and deleted files with the client before updating the inventory. A new legitimate source initially fails the check until it is added to the handoff. Keep an independently reviewed copy in Git so a packaging mistake cannot redefine the expected result.

The initial hook installation fetches its public source. Subsequent checks only call `clasp show-file-status --json`. They need no Google login and never upload project files. The check covers file selection only; it does not exercise the script or inspect the contents of selected files. Tested with pre-commit 4.6 and clasp 3.4.1. [Google’s clasp configuration guide](https://github.com/google/clasp/blob/master/docs/config-files.md)
