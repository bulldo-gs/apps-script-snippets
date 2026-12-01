# Follow an Etsy payout from clearing to bank

A shop has two sales totaling $92.50, an $8 refund and a $4 fee. Its bank later receives $80.50. Open the empty GnuCash practice book and import the two CSVs in order. All figures are fictional USD. [Practice guide](https://bulldo.gs/demos/etsy-deposit-window/#ledger-payout)

| After importing | Etsy clearing | Bank | Sales | Refunds | Fees |
| --- | ---: | ---: | ---: | ---: | ---: |
| 01-activity.csv | 80.50 | 0.00 | 92.50 | 8.00 | 4.00 |
| 02-payout.csv | 0.00 | 80.50 | 92.50 | 8.00 | 4.00 |

[Open the step-by-step instructions](START-HERE.txt) for GnuCash’s **Import Transactions from CSV** assistant and the **GnuCash Export Format** preset. Use a fresh copy of [the empty practice book](start-here.gnucash) when repeating the exercise.

To stage the splits in Sheets, import [the fictional statement](staging.csv) into a tab named Staging and add [the bound custom function](shop-ledger.gs). Enter `=SHOP_LEDGER(Staging!A2:E7,"review")` on an empty tab. The unexplained statement line needs a verified amount and category. Choose `"activity"` and `"payout"` on separate tabs to prepare the two import files.

## When the service invoice is already posted

A statement says a customer paid $100, the processor withheld $3 and the bank received $97. See [the customer invoice payment journal](gnucash-invoice-processor-fee.md) for the three balanced transactions and the saved invoice status after each payment.
