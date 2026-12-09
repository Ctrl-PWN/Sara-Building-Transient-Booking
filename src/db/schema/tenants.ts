import { pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
	id: serial("id").primaryKey(),
	businessName: varchar("business_name").notNull(),
	contactPerson: varchar("contact_person"),
	contactNumber: varchar("contact_number"),
	address: varchar("address"),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
		.defaultNow()
		.notNull(),
});
