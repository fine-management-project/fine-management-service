/*
  Warnings:

  - The values [PROCESSING] on the enum `FineStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "FineStatus_new" AS ENUM ('NEW', 'PROCESSING_DOCUMENT', 'READY_FOR_SIGNING', 'PROCESSING_SIGNING', 'READY_FOR_PAYMENT', 'PROCESSING_PAYMENT', 'PAID', 'CLOSED');
ALTER TABLE "public"."Fine" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Fine" ALTER COLUMN "status" TYPE "FineStatus_new" USING ("status"::text::"FineStatus_new");
ALTER TYPE "FineStatus" RENAME TO "FineStatus_old";
ALTER TYPE "FineStatus_new" RENAME TO "FineStatus";
DROP TYPE "public"."FineStatus_old";
ALTER TABLE "Fine" ALTER COLUMN "status" SET DEFAULT 'NEW';
COMMIT;
