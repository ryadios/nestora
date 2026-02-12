/*
  Warnings:

  - You are about to drop the column `location` on the `room` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('pending', 'under_review', 'approved', 'rejected', 'withdrawn');

-- CreateEnum
CREATE TYPE "AgreementStatus" AS ENUM ('active', 'expired', 'terminated');

-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('rent', 'deposit');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'processing', 'completed', 'failed');

-- CreateEnum
CREATE TYPE "MaintenanceStatus" AS ENUM ('reported', 'in_progress', 'completed');

-- CreateEnum
CREATE TYPE "MaintenancePriority" AS ENUM ('low', 'medium', 'high', 'urgent');

-- DropIndex
DROP INDEX "room_location_idx";

-- AlterTable
ALTER TABLE "room" DROP COLUMN "location";

-- CreateTable
CREATE TABLE "application" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'pending',
    "message" TEXT,
    "preferredMoveIn" TIMESTAMP(3),
    "ownerNotes" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_agreement" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "status" "AgreementStatus" NOT NULL DEFAULT 'active',
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "monthlyRent" DECIMAL(10,2) NOT NULL,
    "securityDeposit" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rental_agreement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment" (
    "id" TEXT NOT NULL,
    "agreementId" TEXT NOT NULL,
    "type" "PaymentType" NOT NULL DEFAULT 'rent',
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "polarCheckoutId" TEXT,
    "polarPaymentId" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_request" (
    "id" TEXT NOT NULL,
    "agreementId" TEXT NOT NULL,
    "reportedBy" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" "MaintenancePriority" NOT NULL DEFAULT 'medium',
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'reported',
    "images" TEXT[],
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenance_request_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "application_roomId_idx" ON "application"("roomId");

-- CreateIndex
CREATE INDEX "application_tenantId_idx" ON "application"("tenantId");

-- CreateIndex
CREATE INDEX "application_status_idx" ON "application"("status");

-- CreateIndex
CREATE UNIQUE INDEX "rental_agreement_roomId_key" ON "rental_agreement"("roomId");

-- CreateIndex
CREATE UNIQUE INDEX "rental_agreement_applicationId_key" ON "rental_agreement"("applicationId");

-- CreateIndex
CREATE INDEX "rental_agreement_tenantId_idx" ON "rental_agreement"("tenantId");

-- CreateIndex
CREATE INDEX "rental_agreement_ownerId_idx" ON "rental_agreement"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "payment_polarCheckoutId_key" ON "payment"("polarCheckoutId");

-- CreateIndex
CREATE UNIQUE INDEX "payment_polarPaymentId_key" ON "payment"("polarPaymentId");

-- CreateIndex
CREATE INDEX "payment_agreementId_idx" ON "payment"("agreementId");

-- CreateIndex
CREATE INDEX "payment_status_idx" ON "payment"("status");

-- CreateIndex
CREATE INDEX "maintenance_request_agreementId_idx" ON "maintenance_request"("agreementId");

-- CreateIndex
CREATE INDEX "maintenance_request_status_idx" ON "maintenance_request"("status");

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rental_agreement" ADD CONSTRAINT "rental_agreement_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rental_agreement" ADD CONSTRAINT "rental_agreement_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rental_agreement" ADD CONSTRAINT "rental_agreement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_agreementId_fkey" FOREIGN KEY ("agreementId") REFERENCES "rental_agreement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_request" ADD CONSTRAINT "maintenance_request_agreementId_fkey" FOREIGN KEY ("agreementId") REFERENCES "rental_agreement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_request" ADD CONSTRAINT "maintenance_request_reportedBy_fkey" FOREIGN KEY ("reportedBy") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
