# Call the next class in OBS

Class 17 is on air. A steward moves class 18 to the top of the schedule and adds a parade. Keep the junior title on the program while you cue the new parade, then show its name when the ring is ready.

[Download the horse-show title rehearsal](https://bulldo.gs/downloads/obs-class-title.zip?utm_source=github&utm_medium=workshop&utm_campaign=class_title)

## Set up a practice scene

1. Unzip the workshop to a local folder. In a practice OBS scene, add a Text (GDI+) or Text (FreeType 2) source, name it **Class title**, and enter **Standby**. Put it inside the canvas and leave **Read from file** off. This script changes the text in the source you select. Any scene that shares that source will show the change.
2. Open **Tools → Scripts**, click **+** and load **class-title.lua**. Choose **Class title** under **Program text source**. Make a working copy of **rundown.csv**, select the copy under **Local rundown CSV**, then click **Reload rundown (hold program)**. The example contains 150 fictional classes.
3. Open **Preview class**, select **CL-017 | Élite Hunter, Junior**, and check the program. It still says **Standby**. Click **Take selected class to program**. Now it reads **Élite Hunter, Junior**.

## Change the running order

Open **revised-rundown.csv** in Google Sheets with **File → Import → Upload**, or use your spreadsheet editor. Class **CL-018** has moved from row 18 of the class list to first place. The inserted **CL-151** is second. Download the current sheet with **File → Download → Comma-separated values**, then replace your working copy at the same path. You can also copy the supplied revised CSV directly over your working copy.

1. Click **Reload rundown (hold program)**. The audience still sees **Élite Hunter, Junior**.
2. Select **CL-151 | Défilé, "Finale"**. You can read the next cue on the desk while the audience sees the junior title. Press **Take** when the parade enters the ring.
3. Select **CL-018 | Élite Hunter, Senior** and press **Take**. If these two hunter classes run back-to-back, their stable IDs help the producer distinguish them. A copy of the same title may have its own class ID.
4. As a final check, add a row with a duplicate ID, save and reload. The desk reports the bad record and rejects new takes until you repair the file and reload. The last program title stays up.

## What appears on screen

Only **public_title** goes into the selected OBS text source. **class_id** stays on the desk for selection. **producer_note** and any other extra columns stay out of both the selection list and the program. The CSV itself contains those notes, so keep an event's working file with the production crew. Review the public-title column before rehearsal. To remove a title from program, hide its text source in OBS.

Keep **class_id** and **public_title** as column headers. Use a unique ID made from letters, numbers, dashes or underscores and keep it when a class moves. Save the CSV as UTF-8. Sheets quotes commas and quotation marks automatically. If a class disappears, reload and choose its replacement explicitly.

The Lua script uses the built-in OBS scripting host and manual text source. It reads the local file when you click **Reload**. OBS stays in control of when you stream or record. The field order can change. The CSV headers determine which values are used.

[OBS text sources](https://obsproject.com/kb/text-sources) · [OBS scripting guide](https://obsproject.com/kb/scripting-guide)
