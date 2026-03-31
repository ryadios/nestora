-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('polar_checkout', 'bank_transfer', 'cash', 'other');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentStatus" ADD VALUE 'cancelled';
ALTER TYPE "PaymentStatus" ADD VALUE 'refunded';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentType" ADD VALUE 'late_fee';
ALTER TYPE "PaymentType" ADD VALUE 'utility';
ALTER TYPE "PaymentType" ADD VALUE 'maintenance';
ALTER TYPE "PaymentType" ADD VALUE 'other';

-- AlterTable
ALTER TABLE "payment" ADD COLUMN     "method" "PaymentMethod" NOT NULL DEFAULT 'polar_checkout',
ADD COLUMN     "notes" TEXT;

-- CreateIndex
CREATE INDEX "payment_type_idx" ON "payment"("type");

-- CreateIndex
CREATE INDEX "payment_dueDate_idx" ON "payment"("dueDate");
