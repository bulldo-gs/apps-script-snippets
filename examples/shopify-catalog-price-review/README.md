# Which wholesale price would this edit remove?

A catalog manager adjusts quantity rules in bulk and leaves two price cells empty. Shopify says that importing a catalog row with both **Fixed Price** and **Compare At** blank removes its fixed price. This local OpenRefine exercise compares the original export with a proposed edit before anyone decides what to upload. A merchant documented the same surprise while testing quantity rules. [Shopify catalog CSV guide](https://help.shopify.com/en/manual/b2b/catalogs/creating-catalogs) · [Practitioner’s test](https://community.shopify.com/t/b2b-catalog-quantity-rules-disappear-after-assigning-a-market/607940/12)

## Try the two catalogs

Download [before.csv](before.csv), [proposal.csv](proposal.csv), [before-history.json](before-history.json) and [proposal-history.json](proposal-history.json). The CSVs contain fictional stock and the column headers from Shopify’s catalog sample.

1. Start OpenRefine locally. From **Create Project**, import the original CSV. Turn off **Parse cell text into numbers, dates, …** so an identifier such as `0017` keeps both zeros. Name the project exactly `Shopify catalog before`.
2. Open **Undo / Redo → Apply**. Paste the contents of `before-history.json` and choose **Perform Operations**. Leave this project in your workspace.
3. Import the proposed CSV into a second project named exactly `Shopify catalog proposal`, again keeping cells as text. Apply `proposal-history.json` there. Each of the two project names must be unique in your workspace.
4. In the new **Price review** column, select **Facet → Text facet**. Choose **Review removal of fixed price**. The example leaves one row, SKU `0017` in Workshop North. It shows a previous fixed price of `12.00` and compare-at price of `15.00`. Inspect the proposed cells before deciding whether the removal was intentional.
5. Clear the facet. The same SKU in Workshop South keeps `14.00`. A separate North SKU, `17`, proposes `0.00` and appears under **Review revised price**. To keep a local copy for discussion, choose **Export → Comma-separated value** after clearing the facet. Keep the exported review separate from your proposed Shopify file.

## Read all eleven proposed rows

| Review | Rows | What to check |
|---|---:|---|
| Review removal of fixed price | 1 | Both proposed prices are blank for a uniquely matched earlier fixed price. |
| Unchanged price text | 1 | Both proposed price strings match the earlier row. |
| Review revised price | 1 | A fixed price is present and one of the two strings changed. Check even a different decimal representation. |
| Needs a fixed price | 1 | Only the proposed compare-at amount is filled. Check the intended pair. |
| Check amount | 1 | Entered price contains a currency symbol or uses an unexpected numeric format. |
| No fixed-price baseline | 2 | Either the original export has no matching row or its fixed price is blank. Check the catalog setting. |
| Ambiguous baseline | 1 | The original has multiple rows with this catalog and SKU. |
| Missing catalog or SKU | 1 | Check the catalog title and identify the variant from its handle and options. |
| Duplicate proposal key | 2 | Review both proposed rows before picking one. |

## Use this in a catalog handbook

Replace the fictional CSVs with private copies of your own **B2B catalog** export and a proposed edit. Use an isolated local workspace for each pair. Matching uses the exact catalog title and SKU. Products identified only by handle and options need separate review. A missing row in a fixed-price export gives no evidence of the underlying percentage price. Quantity breaks, publication, currencies and catalog-wide adjustments require their own checks. The recipe reviews only rows present in the proposal.

The four new columns belong to the local price review. Return to step 0 in the proposal’s **Undo / Redo** tab to remove them. Re-import fresh copies when either source changes. [OpenRefine operation histories](https://openrefine.org/docs/manual/running#reusing-operations)

Copy, adapt and redistribute the recipe, fictional rows and instructions in a merchant handbook, paid course or client onboarding kit. Include the [MIT license](LICENSE) with the copies you distribute.
