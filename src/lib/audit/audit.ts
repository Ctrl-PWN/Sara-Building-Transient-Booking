import type { db } from "@/db";
import { ledgerAuditLog } from "@/db/schema";

type AuditInsert = typeof ledgerAuditLog.$inferInsert;

export type AuditEntry = {
	entityType: AuditInsert["entityType"];
	entityId: number;
	action: AuditInsert["action"];
	before: Record<string, unknown>;
	after: Record<string, unknown> | null;
	reason?: string | null;
	userId: string;
};

// The `tx` that db.transaction passes to its callback. Accepting only this
// (not the plain `db`) means an audit row can only be written inside the same
// transaction as the change it records: both commit, or neither does.
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function writeAudit(tx: Tx, entry: AuditEntry): Promise<void> {
	await tx.insert(ledgerAuditLog).values({
		entityType: entry.entityType,
		entityId: entry.entityId,
		action: entry.action,
		before: entry.before,
		after: entry.after,
		reason: entry.reason ?? null,
		userId: entry.userId,
	});
}
