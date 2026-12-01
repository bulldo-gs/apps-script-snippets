# Insert Google Forms routes from VS Code

Use the two snippets while editing a local Apps Script project. The first shows where each multiple-choice answer is configured to go. The second configures the [three-section attendance practice form](https://github.com/bulldo-gs/apps-script-snippets/blob/26cc0c7cac93981d03329ce2ba5ef584c917fd0c/examples/attendance-branching.md).

1. Put [forms-routing.code-snippets](../.vscode/forms-routing.code-snippets) in the `.vscode` directory at the root of your project. When the file is already at that path in a repository you cloned, open the repository folder.
2. Open a blank JavaScript file. For an Apps Script `.gs` file, click the language name in the status bar and choose **JavaScript** if the editor currently shows **Plain Text**.
3. Open the Command Palette, choose **Snippets: Insert Snippet**, and select one of the names below. You can also type its prefix and trigger suggestions with **Ctrl+Space**. Inserting it adds editable source to the current file.
4. To run the inspector, use a script bound to your form. For the exercise, open the script editor from a private practice form, paste the inserted code, save and run **inspectMultipleChoiceRoutes**. Open the execution log. Form question titles and answer labels will appear there. No responses are read.

| Snippet picker name | Prefix | What happens when you run it in the bound form |
| --- | --- | --- |
| Inspect Forms multiple-choice destinations | `gasInspectFormRoutes` | Lists each multiple-choice answer and its explicit destination or navigation. |
| Configure the attendance practice form | `gasSetAttendanceRoutes` | Sets the two answer destinations and the in-person branch exit for the practice form. Run it on a private copy after setting up the exercise. |

For the configured exercise, look for **In person → In-person arrival** and **Online → Online joining instructions**. The inspector includes the destination item's position so you can tell identically titled sections apart. **No choice-specific route** means the answer has no explicit jump. Section-level navigation still applies. To verify the respondent experience, preview each path through its final **Submit** button.

The configuration snippet expands to the [published, tested setBranching source](https://github.com/bulldo-gs/apps-script-snippets/blob/26cc0c7cac93981d03329ce2ba5ef584c917fd0c/snippets/setBranching.gs). Google documents [multiple-choice navigation](https://developers.google.com/apps-script/reference/forms/choice). Microsoft documents [sharing project snippets](https://code.visualstudio.com/docs/editing/userdefinedsnippets#_project-snippet-scope).
