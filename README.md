# CleanCar Site Financials

An installable, static financial analysis dashboard for an October–September CleanCar site workbook.

## Run locally

Run `python -m http.server 8000` in this directory and visit http://localhost:8000. The initial view uses synthetic data. Select **Upload workbook** to analyze an authorized local Excel workbook. On supported browsers, use the browser's **Install** menu to install the app, and allow it to finish loading once before using it offline.

## Workbook format

The parser reads three tabs by name. It uses the saved numeric results from Excel, so recalculate and save the file in Excel before upload if formulas have changed.

- **Income Statement** uses column A line labels and prior/current values in B/D, with fiscal years in the column headings.
- **Balance Sheet** uses column A line labels and prior/current values in B/C.
- **Car Counts & Passes** uses month, PY/CY period tag, site cars, and site passes in A/B/C/F.

Future files may advance the dates while retaining the layout and statement line labels. The app reads the annual totals and twelve months of traffic and checks their reconciliation. Hidden GL worksheets are kept in the original file for team review. Workbook files never leave the browser and are held in memory until the page closes or the workbook is replaced.

## Demo walkthrough

1. Compare site operating income, reported income and operating activity in Overview.
2. Open Cost of Capital and explain how beta and leverage change the hurdle rate.
3. Compare the Base and Downside forecasts and show the cash reserve and external funds needed.
4. Show the working capital cash estimate and benchmark caveats.
5. Play the three-round Audit Challenge, then move the slider in Financial Integrity and trace the fictional revenue discrepancy into income, cash and equity.

## Hosting

This directory can be served by any HTTPS static host, including GitHub Pages. In GitHub, choose **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Keep private workbooks and the private client memo outside the public repository.

The source contains the SheetJS CE browser bundle with its license. The dashboard has no backend, analytics or remote scripts.
