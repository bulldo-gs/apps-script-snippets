# Which workbook can an earlier WooCommerce buyer download?

You have corrected a worksheet that accompanies a workshop. Should you replace the file in its existing download row, or add the new edition as a second download? Follow two fictional buyers’ timelines in a disposable WooCommerce shop, then open the actual files their orders allow.

**[Start the practice shop in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Fbulldo-gs%2Fapps-script-snippets%2Fmain%2Fexamples%2Fwoocommerce-workbook-revisions%2Fblueprint.json)**. Allow time for WordPress and WooCommerce to load. The exercise opens on its results page and signs you in as the local shop administrator. The two products and four zero-total orders belong to this temporary shop. It suppresses email and requires no customer data, payment or account of your own.

1. Read the results table. Both products started with edition 1 and an allowance of two downloads in 14 days. The update changes the new-order allowance to five downloads in 30 days.
2. Follow **My Account → Downloads** on that page. One practice customer owns all four orders. The product column identifies the update method, and the allowance distinguishes the earlier order from the later one.
3. Try **Replace practice workbook** with two downloads remaining. Open the downloaded ZIP and then `workshop-seats.xlsx`. Edition 2 has a **Seats left** column showing 4 for Morning and 0 for Afternoon. Reload **Downloads** to see the allowance fall to one.
4. Try **Append practice workbook** with two downloads remaining. Its edition 1 has only **Session**, **Capacity** and **Booked**. The later Append order offers both editions, with a separate allowance for each. The start-page table preserves the original snapshot as you use those allowances.

| Update to the product | Earlier order after update | Later order |
| --- | --- | --- |
| Replace the file in its existing row | Edition 2, original allowance of 2 and original 14-day expiry | Edition 2, 5 downloads in 30 days |
| Keep edition 1 and add a row for edition 2 | Edition 1, original allowance of 2 and original 14-day expiry | Editions 1 and 2, each with 5 downloads in 30 days |

For a correction an earlier buyer should receive, edit the file on the existing product download row and save the product. For a new extra available to future orders, keep the original row and add a file. Preserve a backup of the old edition if you need that history. The earlier buyer’s remaining allowance and expiry still govern whether they can download a replacement. You can inspect these in **WooCommerce → Orders → [order] → Downloadable product permissions**. The practice shop covers completed, unexpired orders with unused downloads.

## Reuse the worksheet

Download [edition 1](./workbook-v1.zip) and [edition 2](./workbook-v2.zip). Each ZIP contains an original workshop seat planner and its MIT notice. Unzip the file, open the workbook in a spreadsheet editor, and edit the blue inputs. In Google Sheets, use **File → Import → Upload** with the extracted XLSX. Change Morning bookings to 9 in edition 2 to see 3 seats left. A trainer or workbook publisher can adapt and redistribute the planner and exercise with the included [MIT notice](../../LICENSE).

## Reproduce the exercise

The [Blueprint](./blueprint.json) pins WordPress 7.1.5, PHP 8.3 and WooCommerce 11.3.1. It fetches WooCommerce from WordPress.org and seeds the products with [ordinary WooCommerce product and order methods](./setup.php). Replacing retains the existing download ID as the product editor does. Appending creates another ID. Completing an order creates its actual WooCommerce download permissions. To reset all five allowances, start a fresh Playground.

On December 1, 2026, all five files offered by the native My Account screen matched the corresponding original ZIP byte for byte. Each successful download reduced that grant’s allowance by one and preserved its expiry. Gnumeric opened edition 2 and returned 4 and 0 for the two sample sessions. Store extensions, manual permission changes and subscription products can have different rules.

[WooCommerce download settings and file updates](https://woocommerce.com/document/digital-downloadable-product-handling/) · [Merchant’s question about earlier orders](https://wordpress.org/support/topic/access-to-download-files-after-file-update/) · [WordPress Playground Blueprints](https://developer.wordpress.org/playground/blueprints/getting-started/)

## Help a catalog manager check a variation import

A Field cup comes in two finishes. A typo in the Ink variation’s parent SKU can leave the storefront offering only Moss, even when WooCommerce’s import summary counts both variations. [Check both rows in Sheets and rehearse the storefront repair](https://bulldo.gs/demos/woocommerce-variation-import/?utm_source=github&utm_medium=referral&utm_campaign=woocommerce-workbook-publishers). The exercise includes two reusable CSVs and a disposable WordPress Playground shop.

## Include one workbook with a shippable workshop kit

A physical kit can include its own downloadable companion. In the practice shop, check whether each order offers the planner while the box is still being prepared. The editable workbook can be rebranded and bundled with a workshop. [Pack a shippable kit with its learner workbook](https://bulldo.gs/demos/woocommerce-variation-import/?utm_source=github&utm_medium=referral&utm_campaign=physical-kit-companion#workshop-companion).

## Test a sale on one finish

[Open the Field cup pricing exercise](https://bulldo.gs/demos/woocommerce-variation-import/#variation-sale). Start the free browser practice shop, choose Moss and Ink, and compare each selected price with the range shown on the parent product. Its one-row CSV changes only the Ink variation.


## Resolve a returning buyer’s support ticket

Two customers ordered Harbor workshop seats before the Seats-left supplement was added. One customer has already used a register download. Practice granting the product’s missing file on that customer’s order. Read both files and their remaining allowances in the native buyer account, then check the other customer’s separate order. A support team can import the case register into Sheets to record the before and after values.

In WooCommerce 11.3.1 the native **Grant access** button for the ticket order added the missing supplement. The original register retained one download and its original expiry. The other customer retained two original downloads and received no supplement. Grant access operates on a product and can add multiple missing files if a product has more than one.

[Open the support ticket and get the Sheets register](https://bulldo.gs/demos/woocommerce-variation-import/?utm_source=github&utm_medium=referral&utm_campaign=returning_workbook#restore-one-file) · [Launch the practice directly in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fraw.githubusercontent.com%2Fbulldo-gs%2Fapps-script-snippets%2Fmain%2Fexamples%2Fwoocommerce-workbook-revisions%2Frestore-download.json)
