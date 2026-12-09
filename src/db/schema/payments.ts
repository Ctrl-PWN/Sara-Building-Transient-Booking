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
	varchar,
} from "drizzle-orm/pg-core";

import { user } from "../../../auth-schema";
import { bookings } from "./bookings";
import { chargeGroupEnum, paymentMethodEnum } from "./enums";
import { leases } from "./leases";

// A payment is made against one charge group of one billing period of one
// monthly account (long-term booking or lease), not against a single charge (D1, D2).
export const payments = pgTable(
	"payments",
	{
		id: serial("id").primaryKey(),
		bookingId: integer("booking_id").references(() => bookings.id),
		leaseId: integer("lease_id").references(() => leases.id),
		periodStart: date("period_start", { mode: "string" }).notNull(),
		chargeGroup: chargeGroupEnum("charge_group").notNull(),
		amount: decimal("amount", { precision: 19, scale: 4 }).notNull(),
		paymentMethod: paymentMethodEnum("payment_method").notNull(),
		referenceNumber: varchar("reference_number"),
		paidAt: timestamp("paid_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		recordedBy: text("recorded_by").references(() => user.id, {
			onDelete: "set null",
		}),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }),
		updatedBy: text("updated_by").references(() => user.id, {
			onDelete: "set null",
		}),
		deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
	},
	(table) => [
		index("payments_lease_period_idx").on(table.leaseId, table.periodStart),
		index("payments_booking_period_idx").on(table.bookingId, table.periodStart),
		// Exactly one account: a booking or a lease, never both or neither.
		check(
			"payments_one_account",
			sql`(${table.bookingId} IS NULL) <> (${table.leaseId} IS NULL)`,
		),
		check("payments_amount_positive", sql`${table.amount} > 0`),
	],
);
