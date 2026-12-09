import { sql } from "drizzle-orm";
import {
	check,
	date,
	decimal,
	index,
	pgTable,
	serial,
	text,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";

import { user } from "../../../auth-schema";
import { utilityTypeEnum } from "./enums";

// General per-unit rates (D7). A charge stores the rate it was billed at,
// so editing a rate here never changes past bills.
export const utilityRates = pgTable(
	"utility_rates",
	{
		id: serial("id").primaryKey(),
		utilityType: utilityTypeEnum("utility_type").notNull(),
		ratePerUnit: decimal("rate_per_unit", {
			precision: 19,
			scale: 4,
		}).notNull(),
		unitLabel: varchar("unit_label").notNull(),
		effectiveFrom: date("effective_from", { mode: "string" }).notNull(),
		createdBy: text("created_by").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("utility_rates_type_effective_idx").on(
			table.utilityType,
			table.effectiveFrom,
		),
		// OTHER is a flat amount and never has a rate.
		check(
			"utility_rates_metered_type",
			sql`${table.utilityType} IN ('ELECTRICITY', 'WATER')`,
		),
		check("utility_rates_rate_positive", sql`${table.ratePerUnit} > 0`),
	],
);
