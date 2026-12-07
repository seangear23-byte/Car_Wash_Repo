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

## Historical beta and forecast funding

The default historical equity beta is 0.9390 for Mister Car Wash (MCW), computed by OLS with an intercept on daily simple price returns. Join [MCW closes](https://chartexchange.com/symbol/nasdaq-mcw/historical/) to [S&P 500 index closes](https://fred.stlouisfed.org/series/SP500) by date. Use 281 common closes from January 2, 2025 through February 17, 2026, the last close before the public take-private announcement. Calculate 280 returns as close divided by the previous common close minus one. The slope is sample covariance (0.0001229304) divided by market-return sample variance (0.0001309113). R² is 0.1953.

The [MCW FY2025 Form 10-K](https://www.sec.gov/Archives/edgar/data/1853513/000119312526078965/mcw-20251231.htm) supplies $800.074 million of debt principal and 328,282,533 shares outstanding at December 31. Divide the principal (a proxy for market debt, excluding leases) by the shares times the $5.56 close for 43.83% D/E. The [U.S. Business & Consumer Services sector](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/wacc.html) is shown as a sensitivity. Debt YTM uses editable illustrative terms.

The forecast cash bridge reconciles opening cash, cash from operations, capital expenditures and scheduled debt repayments to cash before new funding. Any shortfall to the minimum reserve becomes external funds needed (EFN).
