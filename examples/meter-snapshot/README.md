# Two electricity meter readings in one Google Sheets row

Use this Home Assistant script when your meter exposes separate cumulative totals for two tariffs. Preview both values together before writing a row. Keep the original meter registers for comparison. To calculate consumption over an interval, compare two dated snapshots of the same register and account for resets.

[Open the blueprint import preview in your Home Assistant](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fbulldo-gs%2Fapps-script-snippets%2Fblob%2Fmain%2Fexamples%2Fmeter-snapshot%2Ftwo-tariff.yaml) · [Review the YAML](two-tariff.yaml)

## Set up a practice tab

1. In Home Assistant Core 2026.11 or newer, connect the Google Sheets integration. Open the Google spreadsheet created during its setup and add a blank tab named **Meter snapshots**. Use an existing integration you trust. Its access is limited to its setup document.
2. Open the import preview above. Check the blueprint name, then choose **Import blueprint**. You can also paste the GitHub file address into **Settings → Automations & scenes → Blueprints → Import blueprint**.
3. Create a script from the blueprint. Choose two distinct energy sensors that report cumulative readings in kWh, the Google Sheets integration, and the practice tab. Name the script **Meter snapshot** and save it. No schedule is configured.

## Preview and append

In **Developer tools → Actions**, choose the script you just created. Leave **Append this row** off and perform the action. The script response includes the timestamp, readings and worksheet.

| Fictional pair | Preview result |
| --- | --- |
| Tariff 1 reads 0 kWh and tariff 2 reads 48.25 kWh | Preview contains the numbers 0 and 48.25. |
| Tariff 1 is unavailable | Review the sensor. The script skips the row. |
| A sensor reports Wh, or both selections point to one meter | Review the selection. The script skips the row. |

When the preview looks right, turn **Append this row** on and perform the action once. The script samples the sensors again at the time of that run. Look in the named tab for **Sampled at**, **Tariff 1 kWh** and **Tariff 2 kWh**. Matching headers can appear in any order. On a blank tab the integration adds them. A second confirmed run adds a second row, even if the readings have stayed the same. If the request ends with an error or times out, inspect the sheet before running it again.

In a disposable Home Assistant Core 2026.11.3 instance, the imported script returned both fictional readings in preview. Two preview runs made zero append calls. One confirmed run made one append call. Six invalid-input cases made zero further calls. We also exercised the native Google Sheets row builder with a simulated worksheet whose headers were in a different order. These checks used synthetic readings and a local substitute for the provider.

[Google Sheets integration](https://www.home-assistant.io/integrations/google_sheets/) · [Append action](https://www.home-assistant.io/actions/google_sheets.append_sheet/) · [Practitioner’s confirmed two-tariff example](https://community.home-assistant.io/t/google-sheets-integration-write-slimmelezer-data-to-column-e-or-f-howto/986714/8)

## When the source meter resets every day

An energy installer needs both the current reading and a record of any interval the device missed. In a two-site Home Assistant rehearsal, Harbor reported 5.2 kWh and then zero at midnight. Its helper kept the 5.2 kWh. On another night the source went offline and returned at 0.2 kWh. The accounted total stayed at 6.0 until the next measured increase. The customer’s handoff records a gap for that interval.

[Open the editable two-site installer register and matching utility-meter settings](https://bulldo.gs/demos/resetting-energy-meter/). The Harbor and Ridge fixtures let you check your own copy against 6.7 kWh with incomplete coverage and 2.4 kWh since the baseline, respectively.
