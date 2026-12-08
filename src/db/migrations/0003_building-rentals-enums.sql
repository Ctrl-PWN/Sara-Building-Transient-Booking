CREATE TYPE "public"."audit_action" AS ENUM('EDIT', 'DELETE');--> statement-breakpoint
CREATE TYPE "public"."audit_entity_type" AS ENUM('CHARGE', 'PAYMENT');--> statement-breakpoint
CREATE TYPE "public"."charge_group" AS ENUM('RENT', 'UTILITIES', 'FEES', 'ADVANCE');--> statement-breakpoint
CREATE TYPE "public"."lease_status" AS ENUM('ACTIVE', 'ENDED');--> statement-breakpoint
CREATE TYPE "public"."space_status" AS ENUM('VACANT', 'OCCUPIED', 'MAINTENANCE');--> statement-breakpoint
ALTER TYPE "public"."ledger_transaction_category" ADD VALUE 'RENT';--> statement-breakpoint
ALTER TYPE "public"."ledger_transaction_category" ADD VALUE 'RENT_ADJUSTMENT';--> statement-breakpoint
ALTER TYPE "public"."payment_method" ADD VALUE 'ADVANCE';--> statement-breakpoint
ALTER TABLE "ledger_transactions" ALTER COLUMN "utility_type" SET DATA TYPE text;--> statement-breakpoint
-- Hand-written (D8): INTERNET is no longer a utility type. Existing rows become
-- OTHER, keeping "Internet" in the description, before the enum is recreated.
UPDATE "ledger_transactions"
SET
	"utility_type" = 'OTHER',
	"description" = CASE
		WHEN "description" IS NULL OR btrim("description") = '' THEN 'Internet'
		WHEN "description" ILIKE '%internet%' THEN "description"
		ELSE 'Internet: ' || "description"
	END
WHERE "utility_type" = 'INTERNET';--> statement-breakpoint
DROP TYPE "public"."utility_type";--> statement-breakpoint
CREATE TYPE "public"."utility_type" AS ENUM('ELECTRICITY', 'WATER', 'OTHER');--> statement-breakpoint
ALTER TABLE "ledger_transactions" ALTER COLUMN "utility_type" SET DATA TYPE "public"."utility_type" USING "utility_type"::"public"."utility_type";--> statement-breakpoint
-- Hand-edited: this index was added to the schema without a migration and may
-- already exist on databases set up with `db:push`.
CREATE UNIQUE INDEX IF NOT EXISTS "rooms_room_number_active_unique" ON "rooms" USING btree ("room_number") WHERE "rooms"."deleted_at" is null;