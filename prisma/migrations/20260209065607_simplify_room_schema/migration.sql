/*
  Warnings:

  - You are about to drop the column `address` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `amenities` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `area` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `availableFrom` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `city` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `floor` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `furnishing` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `latitude` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `longitude` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `postalCode` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `room` table. All the data in the column will be lost.
  - You are about to drop the column `totalFloors` on the `room` table. All the data in the column will be lost.
  - Added the required column `location` to the `room` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "room_latitude_longitude_idx";

-- AlterTable
ALTER TABLE "room" DROP COLUMN "address",
DROP COLUMN "amenities",
DROP COLUMN "area",
DROP COLUMN "availableFrom",
DROP COLUMN "city",
DROP COLUMN "country",
DROP COLUMN "floor",
DROP COLUMN "furnishing",
DROP COLUMN "latitude",
DROP COLUMN "longitude",
DROP COLUMN "postalCode",
DROP COLUMN "state",
DROP COLUMN "totalFloors",
ADD COLUMN     "location" TEXT NOT NULL;
