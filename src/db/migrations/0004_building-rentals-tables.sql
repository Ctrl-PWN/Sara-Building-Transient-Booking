CREATE TABLE "ledger_audit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"entity_type" "audit_entity_type" NOT NULL,
	"entity_id" integer NOT NULL,
	"action" "audit_action" NOT NULL,
	"before" jsonb,
	"after" jsonb,
	"reason" text,
	"user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lease_rent_changes" (
	"id" serial PRIMARY KEY NOT NULL,
	"lease_id" integer NOT NULL,
	"effective_period_start" date NOT NULL,
	"old_rent" numeric(19, 4) NOT NULL,
	"new_rent" numeric(19, 4) NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lease_rent_changes_rent_positive" CHECK ("lease_rent_changes"."new_rent" > 0)
);
--> statement-breakpoint
CREATE TABLE "leases" (
	"id" serial PRIMARY KEY NOT NULL,
	"space_id" integer NOT NULL,
	"tenant_id" integer NOT NULL,
	"monthly_rent" numeric(19, 4) NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"advance_amount" numeric(19, 4),
	"status" "lease_status" DEFAULT 'ACTIVE' NOT NULL,
	"ended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leases_end_after_start" CHECK ("leases"."end_date" IS NULL OR "leases"."end_date" >= "leases"."start_date"),
	CONSTRAINT "leases_rent_positive" CHECK ("leases"."monthly_rent" > 0),
	CONSTRAINT "leases_advance_non_negative" CHECK ("leases"."advance_amount" IS NULL OR "leases"."advance_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"booking_id" integer,
	"lease_id" integer,
	"period_start" date NOT NULL,
	"charge_group" charge_group NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"payment_method" "payment_method" NOT NULL,
	"reference_number" varchar,
	"paid_at" timestamp with time zone DEFAULT now() NOT NULL,
	"recorded_by" text,
	"updated_at" timestamp with time zone,
	"updated_by" text,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "payments_one_account" CHECK (("payments"."booking_id" IS NULL) <> ("payments"."lease_id" IS NULL)),
	CONSTRAINT "payments_amount_positive" CHECK ("payments"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "spaces" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar NOT NULL,
	"location" varchar,
	"size_sqm" numeric(10, 2),
	"default_monthly_rent" numeric(19, 4) NOT NULL,
	"status" "space_status" DEFAULT 'VACANT' NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_name" varchar NOT NULL,
	"contact_person" varchar,
	"contact_number" varchar,
	"address" varchar,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "utility_rates" (
	"id" serial PRIMARY KEY NOT NULL,
	"utility_type" "utility_type" NOT NULL,
	"rate_per_unit" numeric(19, 4) NOT NULL,
	"unit_label" varchar NOT NULL,
	"effective_from" date NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "utility_rates_metered_type" CHECK ("utility_rates"."utility_type" IN ('ELECTRICITY', 'WATER')),
	CONSTRAINT "utility_rates_rate_positive" CHECK ("utility_rates"."rate_per_unit" > 0)
);
--> statement-breakpoint
ALTER TABLE "ledger_audit_log" ADD CONSTRAINT "ledger_audit_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lease_rent_changes" ADD CONSTRAINT "lease_rent_changes_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lease_rent_changes" ADD CONSTRAINT "lease_rent_changes_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leases" ADD CONSTRAINT "leases_space_id_spaces_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leases" ADD CONSTRAINT "leases_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_recorded_by_user_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "utility_rates" ADD CONSTRAINT "utility_rates_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ledger_audit_log_entity_idx" ON "ledger_audit_log" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "lease_rent_changes_lease_idx" ON "lease_rent_changes" USING btree ("lease_id","effective_period_start");--> statement-breakpoint
CREATE UNIQUE INDEX "leases_space_active_unique" ON "leases" USING btree ("space_id") WHERE "leases"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "leases_tenant_idx" ON "leases" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "payments_lease_period_idx" ON "payments" USING btree ("lease_id","period_start");--> statement-breakpoint
CREATE INDEX "payments_booking_period_idx" ON "payments" USING btree ("booking_id","period_start");--> statement-breakpoint
CREATE UNIQUE INDEX "spaces_label_active_unique" ON "spaces" USING btree ("label") WHERE "spaces"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "utility_rates_type_effective_idx" ON "utility_rates" USING btree ("utility_type","effective_from");