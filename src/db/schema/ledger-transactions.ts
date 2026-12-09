import { sql } from "drizzle-orm";
import {
	boolean,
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
	varchar,
} from "drizzle-orm/pg-core";
import { user } from "../../../auth-schema";
import { bookings } from "./bookings";
import {
	ledgerTransactionCategoryEnum,
	paymentMethodEnum,
	utilityTypeEnum,
} from "./enums";
import { leases } from "./leases";

// Charges. Each line belongs to exactly one account: a booking or a lease.
export const ledgerTransactions = pgTable(
	"ledger_transactions",
	{
		id: serial("id").primaryKey(),
		bookingId: integer("booking_id").references(() => bookings.id),
		leaseId: integer("lease_id").references(() => leases.id),
		category: ledgerTransactionCategoryEnum("category").notNull(),
		amount: decimal("amount", { precision: 19, scale: 4 }).notNull(),
		isPaid: boolean("is_paid").notNull().default(false),
		description: text("description"),
		paymentMethod: paymentMethodEnum("payment_method"),
		referenceNumber: varchar("reference_number"),
		utilityType: utilityTypeEnum("utility_type"),
		billingPeriodIndex: integer("billing_period_index"),
		// Monthly accounts only: the billing period this line belongs to, and when it is due (D3, D4).
		periodStart: date("period_start", { mode: "string" }),
		dueDate: date("due_date", { mode: "string" }),
		// Per-line payment model for daily and 1-month bookings (D1).
		paidAt: timestamp("paid_at", { withTimezone: true, mode: "string" }),
		recordedBy: text("recorded_by").references(() => user.id, {
			onDelete: "set null",
		}),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }),
		updatedBy: text("updated_by").references(() => user.id, {
			onDelete: "set null",
		}),
		// Metered utilities: readings and the rate the line was billed at (D7).
		meterPrevious: decimal("meter_previous", { precision: 12, scale: 3 }),
		meterCurrent: decimal("meter_current", { precision: 12, scale: 3 }),
		rateSnapshot: decimal("rate_snapshot", { precision: 19, scale: 4 }),
		createdAt: timestamp("created_at", {
			withTimezone: true,
			mode: "string",
		})
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check(
			"ledger_transactions_one_account",
			sql`(${table.bookingId} IS NULL) <> (${table.leaseId} IS NULL)`,
		),
		check(
			"ledger_transactions_meter_order",
			sql`${table.meterPrevious} IS NULL OR ${table.meterCurrent} IS NULL OR ${table.meterCurrent} >= ${table.meterPrevious}`,
		),
		// One RENT line per account and period, so rent generation is idempotent.
		// NULLs are distinct, so lease rows never collide in the booking index
		// (and vice versa), and lines without a period_start never collide.
		uniqueIndex("ledger_transactions_booking_rent_period_unique")
			.on(table.bookingId, table.periodStart)
			.where(sql`${table.category} = 'RENT'`),
		uniqueIndex("ledger_transactions_lease_rent_period_unique")
			.on(table.leaseId, table.periodStart)
			.where(sql`${table.category} = 'RENT'`),
		index("ledger_transactions_lease_idx").on(table.leaseId),
	],
);
