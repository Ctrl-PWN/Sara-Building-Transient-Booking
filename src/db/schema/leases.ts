import { sql } from "drizzle-orm";
import {
	check,
	date,
	decimal,
	index,
	integer,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "../../../auth-schema";
import { leaseStatusEnum } from "./enums";
import { spaces } from "./spaces";
import { tenants } from "./tenants";

export const leases = pgTable(
	"leases",
	{
		id: serial("id").primaryKey(),
		spaceId: integer("space_id")
			.references(() => spaces.id)
			.notNull(),
		tenantId: integer("tenant_id")
			.references(() => tenants.id)
			.notNull(),
		// Frozen at signing; later changes are recorded in lease_rent_changes.
		monthlyRent: decimal("monthly_rent", { precision: 19, scale: 4 }).notNull(),
		startDate: date("start_date", { mode: "string" }).notNull(),
		// Null means open-ended (no notice given yet).
		endDate: date("end_date", { mode: "string" }),
		// Optional one-month advance: held, covers the last month (D6).
		advanceAmount: decimal("advance_amount", { precision: 19, scale: 4 }),
		status: leaseStatusEnum("status").default("ACTIVE").notNull(),
		endedAt: timestamp("ended_at", { withTimezone: true, mode: "string" }),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("leases_space_active_unique")
			.on(table.spaceId)
			.where(sql`${table.status} = 'ACTIVE'`),
		index("leases_tenant_idx").on(table.tenantId),
		check(
			"leases_end_after_start",
			sql`${table.endDate} IS NULL OR ${table.endDate} >= ${table.startDate}`,
		),
		check("leases_rent_positive", sql`${table.monthlyRent} > 0`),
		check(
			"leases_advance_non_negative",
			sql`${table.advanceAmount} IS NULL OR ${table.advanceAmount} >= 0`,
		),
	],
);

export const leaseRentChanges = pgTable(
	"lease_rent_changes",
	{
		id: serial("id").primaryKey(),
		leaseId: integer("lease_id")
			.references(() => leases.id)
			.notNull(),
		effectivePeriodStart: date("effective_period_start", {
			mode: "string",
		}).notNull(),
		oldRent: decimal("old_rent", { precision: 19, scale: 4 }).notNull(),
		newRent: decimal("new_rent", { precision: 19, scale: 4 }).notNull(),
		createdBy: text("created_by").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("lease_rent_changes_lease_idx").on(
			table.leaseId,
			table.effectivePeriodStart,
		),
		check("lease_rent_changes_rent_positive", sql`${table.newRent} > 0`),
	],
);
