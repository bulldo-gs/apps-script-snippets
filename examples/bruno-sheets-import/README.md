# Find the record array before importing JSON into Google Sheets

An API can return HTTP 200 and still send a shape your Sheet importer cannot use. This Bruno collection makes three GET requests to small, fictional responses. The requests let you see what to map, what an empty result means, and where to stop before writing a sheet.

## Open the collection

Download and extract [the Bruno practice kit](https://bulldo.gs/downloads/bruno-sheets-import.zip), or clone this repository. In Bruno choose **Open Collection** and select the `collection` directory containing `bruno.json`. Select the **Published** environment and run all three requests. It reads the three public fixture files from GitHub. There is no API key or Google connection.

With Node.js and Bruno CLI installed, run this from `collection`:

```sh
bru run --env Published --sandbox safe
```

The same run with the pinned CLI is `npx --yes @usebruno/cli@4.4.0 run --env Published --sandbox safe`. That command may download the CLI.

| Response | Expected observation | Sheets decision |
| --- | --- | --- |
| Wrapped records | All three records live in `items`. Ember has zero open orders and a recorded false review flag. Lake omits both fields. | Map `payload.items` and use `value ?? ''` so those observations survive. |
| Empty result | The response contains `items: []`. | The preview has a header and no data rows. Decide whether a valid empty refresh should replace previously imported data. |
| Wrong shape | The HTTP response succeeded, but `items` is an object. | Stop before clearing or writing the sheet. The passing test confirms this is the expected rejection case. |

The expected run has three successful requests, three HTTP-status assertions and four passing tests.

## Preview the same responses in Apps Script

Copy `preview.gs` into an Apps Script project. Pass a parsed response to `previewApiItems(payload)`. For the first fixture, the return value is:

```json
[["account","openOrders","reviewed"],["Ember",0,false],["Lake","",""],["Oak",4,true]]
```

The function returns a two-dimensional table in memory. For the empty example it returns only the three headings. For the wrong shape it throws before it returns any table. Adapt the `items` field and column names to the contract of your own API. A service that returns a top-level array needs the [top-level array example](../../snippets/importJsonFromApi.gs) instead. That example replaces the contents of its active tab; use a blank practice tab.

If you want to run locally without requesting the published files, serve only the `fixtures` folder on loopback and supply its address as Bruno's `fixtureRoot` environment variable. The included [MIT license](./LICENSE.txt) covers the practice files.
