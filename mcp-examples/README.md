# Rehearse a Google Apps Script example with MCP

Ask your coding assistant, “Two copies of a library book have the same barcode in my import sheet. Which example can show what happens?” It can find the Koha example, read the exact Apps Script and run its comparison. The practice rows produce the message `Repeated barcode on row 3.`

## Install the desktop bundle

[Download Workspace spreadsheet rehearsals 0.1.0](https://github.com/bulldo-gs/apps-script-snippets/releases/download/workspace-rehearsals-mcpb-v0.1.0/workspace-rehearsals-0.1.0.mcpb). The bundle contains the three practice sheets, their Apps Script sources, the Node.js server and its dependencies. It runs the included examples locally, with no Google account or API key.

1. Open the downloaded MCPB in a desktop client that supports local MCP Bundles and Node.js 20 or newer. If the client provides an extension installer, select the downloaded file there.
2. Review the publisher and the two listed tools, then confirm the local installation. This release is an unsigned community extension. A managed desktop may require administrator approval.
3. Ask the client to run the Koha library example with the comparison inputs. The second copy uses the first copy’s barcode, and the exercise returns `Repeated barcode on row 3.`
4. Open the original fixture or source to inspect how it reached that result. Remove the extension in your client's settings when finished.

The [release page](https://github.com/bulldo-gs/apps-script-snippets/releases/tag/workspace-rehearsals-mcpb-v0.1.0) lists the SHA-256 of this file. For a local rebuild, place the official MCPB CLI on your PATH and run `node mcp-examples/package-desktop.mjs` from the repository root. This edition was packed with `@anthropic-ai/mcpb` 2.1.2. Its [manifest](desktop/manifest.json) declares the entry point, runtime and tools. Third-party notices and practice-file licenses are included.

## Install in Gemini CLI

With Node.js 20 or newer and Gemini CLI installed, clone the public source and install that directory. The extension includes its dependencies.

```sh
git clone https://github.com/bulldo-gs/apps-script-snippets.git
gemini extensions install ./apps-script-snippets
gemini mcp list
```

Review the folder and extension prompts for your clone. The list should show **bulldogs-workspace-examples** as connected. Ask Gemini which example demonstrates a reused library barcode, or use the client-independent practice cases below. To remove the extension, run `gemini extensions uninstall bulldogs-workspace-examples`.

Gemini CLI 0.71.1 rejected a direct Git-URL install during its Git configuration check on our Linux test host. Installing the cloned directory worked with a fresh Gemini profile. To pick up a later revision of a local installation, update your clone and reinstall it.

The extension includes the locked server dependencies and reads the same source and practice files as the standard setup. Its [third-party license notices](./GEMINI-NOTICES.txt) travel with that bundle. To reproduce it from a checkout, run `npm ci --ignore-scripts` and `npm run build:gemini` in `mcp-examples`. The build fetches the pinned esbuild tool if needed.

## Connect another local client

Install Node.js 20 or newer, then clone the complete examples repository. The server loads the workshops and their original practice files from this checkout.

```sh
git clone https://github.com/bulldo-gs/apps-script-snippets.git
cd apps-script-snippets/mcp-examples
npm ci --ignore-scripts
node -p "require('node:path').resolve('server.mjs')"
```

Copy the absolute path printed by the last command. In your MCP client, add a **stdio** server with command `node` and that path as its single argument. For clients that accept this JSON format, replace the path below with yours. Clients that use a different settings format accept the same command and argument.

```json
{
  "mcpServers": {
    "bulldogs-workspace-examples": {
      "command": "node",
      "args": ["/absolute/path/to/apps-script-snippets/mcp-examples/server.mjs"]
    }
  }
}
```

Restart or reconnect the server in your client. Opening the tool list should show `list_workspace_examples` and `rehearse_workspace_example`. The process uses the included files and can run offline after dependency installation. It takes no Google credentials or user-supplied scripts, paths or spreadsheet data.

## Try the practice cases

| Ask your assistant | Original practice | Comparison |
| --- | --- | --- |
| Which approved cookbook recipes keep their individual print credits? | The two *Orchard Toast* rows keep separate contributors. | Withhold the first approved row and check which credit remains. |
| How do physical library copies stay with a shared title? | Three distinct barcodes become three holdings under two MARC records. | Reuse a barcode and read the source's row-specific rejection. |
| Can I prepare field-survey rows after the columns move? | The custom function selects six named waypoint fields in standard order. | Reverse the input columns and compare every output row with the original. |

The list tool returns each workshop guide and its `bulldogs://` source and fixture resources. Resource-capable clients can read either one directly. The rehearsal tool takes the example ID and a scenario, `original` or `comparison`. Its response contains the synthetic input and the actual return value or expected rejection from the published function. For the survey example, building route geometries is a later step in the linked QGIS workshop.

For a command-line check, run the official MCP Inspector from the `mcp-examples` directory:

```sh
npx --yes @modelcontextprotocol/inspector@2.17.0 --cli node ./server.mjs --method tools/call --tool-name rehearse_workspace_example --tool-arg example=koha-holdings --tool-arg scenario=comparison
```

The Inspector may download its own tooling on first use. The repo's [MIT license](../LICENSE) covers the examples server.
