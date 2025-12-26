-- CreateEnum
CREATE TYPE "FineType" AS ENUM ('TRAFFIC', 'ENVIRONMENTAL', 'CORPORATE', 'CONTEMPT', 'TAX');

-- CreateEnum
CREATE TYPE "FineStatus" AS ENUM ('NEW', 'READY_FOR_PAYMENT', 'PROCESSING', 'PAID', 'CLOSED');

-- CreateTable
CREATE TABLE "Fine" (
    "id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "type" "FineType" NOT NULL,
    "status" "FineStatus" NOT NULL DEFAULT 'NEW',

    CONSTRAINT "Fine_pkey" PRIMARY KEY ("id")
);
