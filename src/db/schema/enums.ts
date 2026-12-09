import { pgEnum } from "drizzle-orm/pg-core";

export const bookingStatusEnum = pgEnum("booking_status", [
	"RESERVED",
	"CHECKED_IN",
	"CHECKED_OUT",
	"CANCELLED",
	"EVICTED",
	"TRANSFERRED",
]);

export const bookingPaymentStatusEnum = pgEnum("booking_payment_status", [
	"CURRENT",
	"OVERDUE",
	"PAID_IN_FULL",
]);

export const roomStatusEnum = pgEnum("room_status", [
	"AVAILABLE",
	"MAINTENANCE",
	"OUT_OF_ORDER",
	"OCCUPIED",
]);

export const ledgerTransactionCategoryEnum = pgEnum(
	"ledger_transaction_category",
	[
		"ROOM_CHARGE",
		"DEPOSIT",
		"PAYMENT",
		"REFUND",
		"ADVANCE",
		"LATE_FEE",
		"UTILITY",
		"RENT",
		"RENT_ADJUSTMENT",
	],
);

export const paymentMethodEnum = pgEnum("payment_method", [
	"CASH",
	"GCASH",
	"BANK_TRANSFER",
	"ADVANCE",
]);

export const userRoleEnum = pgEnum("user_role", ["admin", "staff"]);

export const bookingTypeEnum = pgEnum("booking_type", ["DAILY", "MONTHLY"]);

export const utilityTypeEnum = pgEnum("utility_type", [
	"ELECTRICITY",
	"WATER",
	"OTHER",
]);

export const spaceStatusEnum = pgEnum("space_status", [
	"VACANT",
	"OCCUPIED",
	"MAINTENANCE",
]);

export const leaseStatusEnum = pgEnum("lease_status", ["ACTIVE", "ENDED"]);

export const chargeGroupEnum = pgEnum("charge_group", [
	"RENT",
	"UTILITIES",
	"FEES",
	"ADVANCE",
]);

export const auditActionEnum = pgEnum("audit_action", ["EDIT", "DELETE"]);

export const auditEntityTypeEnum = pgEnum("audit_entity_type", [
	"CHARGE",
	"PAYMENT",
]);

export const bookingStatusValues = bookingStatusEnum.enumValues;
export const bookingPaymentStatusValues = bookingPaymentStatusEnum.enumValues;
export const roomStatusValues = roomStatusEnum.enumValues;
export const ledgerTransactionCategoryValues =
	ledgerTransactionCategoryEnum.enumValues;
export const paymentMethodValues = paymentMethodEnum.enumValues;
export const userRoleValues = userRoleEnum.enumValues;
export const bookingTypeValues = bookingTypeEnum.enumValues;
export const utilityTypeValues = utilityTypeEnum.enumValues;

// Methods a guest pays with directly. ADVANCE means "taken from the advance"
// and is only set by billing code, so booking forms must not offer it.
export const cashPaymentMethodValues = [
	"CASH",
	"GCASH",
	"BANK_TRANSFER",
] as const satisfies readonly PaymentMethod[];

export type BookingStatus = (typeof bookingStatusEnum.enumValues)[number];
export type BookingPaymentStatus =
	(typeof bookingPaymentStatusEnum.enumValues)[number];
export type RoomStatus = (typeof roomStatusEnum.enumValues)[number];
export type LedgerTransactionCategory =
	(typeof ledgerTransactionCategoryEnum.enumValues)[number];
export type PaymentMethod = (typeof paymentMethodEnum.enumValues)[number];
export type CashPaymentMethod = (typeof cashPaymentMethodValues)[number];
export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type BookingType = (typeof bookingTypeEnum.enumValues)[number];
export type UtilityType = (typeof utilityTypeEnum.enumValues)[number];
