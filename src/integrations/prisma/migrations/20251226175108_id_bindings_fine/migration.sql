/*
  Warnings:

  - Added the required column `issuerId` to the `Fine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Fine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Fine` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Fine" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "issuerId" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL;
