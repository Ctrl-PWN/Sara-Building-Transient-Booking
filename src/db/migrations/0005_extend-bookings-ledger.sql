ALTER TABLE "ledger_transactions" ALTER COLUMN "booking_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "is_long_term" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "lease_id" integer;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "period_start" date;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "due_date" date;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "recorded_by" text;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "updated_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "updated_by" text;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "meter_previous" numeric(12, 3);--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "meter_current" numeric(12, 3);--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD COLUMN "rate_snapshot" numeric(19, 4);--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD CONSTRAINT "ledger_transactions_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD CONSTRAINT "ledger_transactions_recorded_by_user_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD CONSTRAINT "ledger_transactions_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ledger_transactions_booking_rent_period_unique" ON "ledger_transactions" USING btree ("booking_id","period_start") WHERE "ledger_transactions"."category" = 'RENT';--> statement-breakpoint
CREATE UNIQUE INDEX "ledger_transactions_lease_rent_period_unique" ON "ledger_transactions" USING btree ("lease_id","period_start") WHERE "ledger_transactions"."category" = 'RENT';--> statement-breakpoint
CREATE INDEX "ledger_transactions_lease_idx" ON "ledger_transactions" USING btree ("lease_id");--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD CONSTRAINT "ledger_transactions_one_account" CHECK (("ledger_transactions"."booking_id" IS NULL) <> ("ledger_transactions"."lease_id" IS NULL));--> statement-breakpoint
ALTER TABLE "ledger_transactions" ADD CONSTRAINT "ledger_transactions_meter_order" CHECK ("ledger_transactions"."meter_previous" IS NULL OR "ledger_transactions"."meter_current" IS NULL OR "ledger_transactions"."meter_current" >= "ledger_transactions"."meter_previous");