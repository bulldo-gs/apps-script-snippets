# GnuCash journal for a customer invoice paid through a processor

A studio has a posted $100 service invoice. The processor statement shows the customer paid $100, a $3 processing fee and a $97 bank deposit. All amounts are fictional USD.

| Operation | Debit | Credit | Amount | Invoice still due |
| --- | --- | --- | ---: | ---: |
| Post INV-001 | Assets:Receivables | Income:Services | $100 | $100 |
| Apply the net deposit | Assets:Bank | Assets:Receivables | $97 | $3 |
| Apply the documented fee | Expenses:Processor Fees | Assets:Receivables | $3 | $0 |

In the GnuCash 5.14 desktop **Process Payment** dialog, select Practice Studio and invoice **INV-001**. Set the payment to $97 and choose **Bank** under **Assets**. On the second visit, the invoice shows $3 due. Select it again and apply $3 to **Processor Fees** under **Expenses**. The saved book shows $100 of service income, $97 in the bank and a paid invoice.

In the companion exercise you can open the posted invoice, the $97 checkpoint and the completed book individually. Use the $97 checkpoint to see what remains due if a customer truly paid only $97 and the statement gives no evidence of a fee. [Open the practice guide and download the three books](https://bulldo.gs/demos/etsy-deposit-window/?via=github_invoice_journal#paid-invoice-fee).

GnuCash 5.11 expanded the transfer accounts available for customer payments. [Release announcement](https://lists.gnucash.org/pipermail/gnucash-user/2025-March/116084.html). [GnuCash customer payment manual](https://gnucash.org/docs/v5/C/gnucash-manual/busnss-ar-payment.html).
