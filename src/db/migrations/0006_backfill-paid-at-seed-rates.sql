-- Custom SQL migration (CTR-100): data only, no schema changes.

-- 1. Backfill paid_at on lines that are already paid.
--    The real paid date was never stored, so created_at is the closest value.
--    recorded_by stays NULL: who recorded these payments is unknown.
--    "paid_at IS NULL" keeps any real paid date that already exists.
UPDATE "ledger_transactions"
SET "paid_at" = "created_at"
WHERE "is_paid" = true
	AND "paid_at" IS NULL;--> statement-breakpoint

-- 2. Seed the placeholder general utility rates (D7).
--    effective_from is deliberately early so every existing period finds a rate.
--    Real rates are added later by an admin as new rows with real dates.
--    Skipped if any rates already exist, so it never creates duplicates.
INSERT INTO "utility_rates" ("utility_type", "rate_per_unit", "unit_label", "effective_from")
SELECT v.utility_type::"public"."utility_type", v.rate_per_unit, v.unit_label, v.effective_from::date
FROM (
	VALUES
		('ELECTRICITY', 13.00, 'kWh', '2000-01-01'),
		('WATER', 40.00, 'm³', '2000-01-01')
) AS v (utility_type, rate_per_unit, unit_label, effective_from)
WHERE NOT EXISTS (SELECT 1 FROM "utility_rates");
