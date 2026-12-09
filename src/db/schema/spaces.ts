import { sql } from "drizzle-orm";
import {
	decimal,
	pgTable,
	serial,
	timestamp,
	uniqueIndex,
	varchar,
} from "drizzle-orm/pg-core";

import { spaceStatusEnum } from "./enums";

export const spaces = pgTable(
	"spaces",
	{
		id: serial("id").primaryKey(),
		label: varchar("label").notNull(),
		location: varchar("location"),
		sizeSqm: decimal("size_sqm", { precision: 10, scale: 2 }),
		defaultMonthlyRent: decimal("default_monthly_rent", {
			precision: 19,
			scale: 4,
		}).notNull(),
		status: spaceStatusEnum("status").default("VACANT").notNull(),
		deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("spaces_label_active_unique")
			.on(table.label)
			.where(sql`${table.deletedAt} is null`),
	],
);
