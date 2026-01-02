/*
  Warnings:

  - Added the required column `currency` to the `Fine` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Fine" ADD COLUMN     "currency" "Currency" NOT NULL;
