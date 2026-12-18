-- SEEDS orders (PO numbers containing "SEEDS", e.g. SEEDS-12182026-01) only appear on the WMS shipped
-- lines report and aren't THD purchase orders: Logistics leaves them out (isIgnoredWmsPo). Remove any
-- already imported.
DELETE FROM "WmsCarton" WHERE "poNumber" ILIKE '%seeds%';
