/*
  Warnings:

  - The values [user] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "RoomType" AS ENUM ('single', 'double', 'shared', 'apartment', 'studio');

-- CreateEnum
CREATE TYPE "Furnishing" AS ENUM ('furnished', 'semi_furnished', 'unfurnished');

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('tenant', 'admin', 'owner');
ALTER TABLE "public"."user" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'tenant';
COMMIT;

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'tenant';

-- CreateTable
CREATE TABLE "room" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'India',
    "postalCode" TEXT,
    "rentPerMonth" DECIMAL(10,2) NOT NULL,
    "deposit" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "roomType" "RoomType" NOT NULL DEFAULT 'single',
    "furnishing" "Furnishing" NOT NULL DEFAULT 'unfurnished',
    "area" DOUBLE PRECISION,
    "floor" INTEGER,
    "totalFloors" INTEGER,
    "amenities" TEXT[],
    "thumbnailUrl" TEXT,
    "availableFrom" TIMESTAMP(3),
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "room_image" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "roomId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "room_image_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "room_latitude_longitude_idx" ON "room"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "room_ownerId_idx" ON "room"("ownerId");

-- CreateIndex
CREATE INDEX "room_isAvailable_idx" ON "room"("isAvailable");

-- CreateIndex
CREATE INDEX "room_image_roomId_idx" ON "room_image"("roomId");

-- AddForeignKey
ALTER TABLE "room" ADD CONSTRAINT "room_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_image" ADD CONSTRAINT "room_image_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Enable PostGIS extension for spatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add geography column for efficient spatial queries
ALTER TABLE "room" ADD COLUMN location geography(Point, 4326);

-- Create spatial index (CRITICAL for performance on distance queries)
CREATE INDEX room_location_idx ON "room" USING GIST (location);

-- Create trigger function to auto-update location from lat/lng
CREATE OR REPLACE FUNCTION update_room_location()
RETURNS TRIGGER AS $$
BEGIN
  NEW.location = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically sync location column
CREATE TRIGGER room_location_trigger
BEFORE INSERT OR UPDATE OF latitude, longitude ON "room"
FOR EACH ROW
EXECUTE FUNCTION update_room_location();
