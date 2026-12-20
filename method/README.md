# Analysis scripts

Scripts used to build the dashboard data, in order. They were run once on December 20, 2026 and use local paths from that run.

- `0_parse_bls.py`: parses Bureau of Labor Statistics API responses (series listed in `3_dashboard_data.py`).
- SEC XBRL "frames" files were downloaded from `https://data.sec.gov/api/xbrl/frames/us-gaap/<concept>/USD/<period>.json` for CY2019 and CY2025 (revenue, cost of sales, SG&A, operating income, receivables, inventory, payables).
- `1_industry_codes.py`: looks up each company's SIC industry code from the SEC submissions API.
- `2_company_panel.py`: builds the company-year table and assigns sectors (banks and lenders excluded).
- `3_dashboard_data.py`: computes medians for companies present in both years, grouped by 2019 revenue, and writes `trends/data.js`.
