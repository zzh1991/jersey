-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Brand" AS ENUM ('NIKE', 'ADIDAS', 'PUMA', 'NEW_BALANCE', 'UNDER_ARMOUR', 'KAPPA', 'LOTTO', 'DIADORA', 'HUMMEL', 'UMBRO', 'MACRON', 'JOMA', 'ERREA', 'LE_COQ_SPORTIF', 'OTHER');

-- CreateEnum
CREATE TYPE "JerseyType" AS ENUM ('PLAYER', 'FAN');

-- CreateEnum
CREATE TYPE "ClothingType" AS ENUM ('SHORT_SLEEVE', 'LONG_SLEEVE', 'HALF_ZIP_TRAINING', 'SHORT_TRAINING', 'LONG_TRAINING');

-- CreateEnum
CREATE TYPE "MatchType" AS ENUM ('HOME', 'AWAY_1', 'AWAY_2', 'AWAY_3', 'CUP');

-- CreateTable
CREATE TABLE "jerseys" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "brand" "Brand" NOT NULL DEFAULT 'OTHER',
    "technology" VARCHAR(255),
    "jerseyType" "JerseyType" NOT NULL,
    "clothingType" "ClothingType" NOT NULL,
    "club" VARCHAR(255) NOT NULL,
    "country" VARCHAR(255) NOT NULL,
    "matchType" "MatchType" NOT NULL,
    "year" INTEGER NOT NULL,
    "season" VARCHAR(20) NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jerseys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jersey_images" (
    "id" SERIAL NOT NULL,
    "jerseyId" INTEGER NOT NULL,
    "imageData" BYTEA NOT NULL,
    "contentType" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jersey_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "jerseys_name_idx" ON "jerseys"("name");

-- CreateIndex
CREATE INDEX "jerseys_club_idx" ON "jerseys"("club");

-- CreateIndex
CREATE INDEX "jerseys_country_idx" ON "jerseys"("country");

-- CreateIndex
CREATE INDEX "jerseys_likes_idx" ON "jerseys"("likes");

-- CreateIndex
CREATE INDEX "jerseys_brand_idx" ON "jerseys"("brand");

-- CreateIndex
CREATE UNIQUE INDEX "jersey_images_jerseyId_key" ON "jersey_images"("jerseyId");

-- AddForeignKey
ALTER TABLE "jersey_images" ADD CONSTRAINT "jersey_images_jerseyId_fkey" FOREIGN KEY ("jerseyId") REFERENCES "jerseys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

