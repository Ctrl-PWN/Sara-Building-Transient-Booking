import {
	index,
	integer,
	jsonb,
	pgTable,
	serial,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

import { user } from "../../../auth-schema";
import { auditActionEnum, auditEntityTypeEnum } from "./enums";

// Every edit and delete of a charge or payment. entity_id has no foreign key:
// it points at either table, and the log row must outlive the deletion it records.
export const ledgerAuditLog = pgTable(
	"ledger_audit_log",
	{
		id: serial("id").primaryKey(),
		entityType: auditEntityTypeEnum("entity_type").notNull(),
		entityId: integer("entity_id").notNull(),
		action: auditActionEnum("action").notNull(),
		before: jsonb("before"),
		// Null for deletes.
		after: jsonb("after"),
		reason: text("reason"),
		userId: text("user_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("ledger_audit_log_entity_idx").on(table.entityType, table.entityId),
	],
);
