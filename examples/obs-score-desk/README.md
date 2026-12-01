# Switch competitors on the OBS scoreboard

Orchid has two points and Cedar has one. The players change stations. Show Cedar on the left, award the next point to Orchid, then restore the original layout. The scores belong to competitor A and competitor B for the entire match.

## Install in a rehearsal scene

1. Extract this folder. In an OBS Studio rehearsal scene, add a new **Text** source named **Score desk**. Use manual text and leave **Read from file** off. Choose a visible font size. The script replaces the text in this source when a setting changes.
2. Open **Tools → Scripts**, click **+**, and select **score-desk.lua**. Select the script, then choose **Score desk** under **Rehearsal text source**.
3. Keep **Orchid** as competitor A with **2** points, and **Cedar** as B with **1**. The preview reads **Orchid 2 | 1 Cedar**.
4. Select **Show competitor B on the left**. The preview reads **Cedar 1 | 2 Orchid**.
5. Change **Points for A** to **3** while the display is swapped. The preview reads **Cedar 1 | 3 Orchid**.
6. Clear **Show competitor B on the left**. The preview reads **Orchid 3 | 1 Cedar**.

Use two different, nonblank names. An incomplete pair leaves the last valid text visible. To use the same scores with your own layout, adjust the source font, color and position in OBS. Use the script’s two score fields for changes during this exercise. If a CSV helper already drives another Text source, keep that source separate.

To remove this control, select it under Tools → Scripts and click **–**. The last rendered text stays on the source until you edit or remove the source.

The script runs locally in OBS. No stream, recording, account, network connection or Python installation is required. The code and original exercise may be adapted under the included MIT license.

[Download the complete OBS rehearsal](https://bulldo.gs/downloads/obs-score-desk.zip?utm_source=github&utm_medium=workshop&utm_campaign=obs-score-desk) for the four reference images captured from the native text source. The included Lua file matches the source in this folder.
