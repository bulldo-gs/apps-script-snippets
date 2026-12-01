# Rehearse a Google Apps Script example with MCP

Ask your coding assistant, “Two copies of a library book have the same barcode in my import sheet. Which example can show what happens?” It can find the Koha example, read the exact Apps Script and run its comparison. The practice rows produce the message `Repeated barcode on row 3.`

## Connect a local client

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
