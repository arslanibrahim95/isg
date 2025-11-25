/*
  Warnings:

  - Made the column `company_id` on table `DocumentTemplate` required. This step will fail if there are existing NULL values in that column.
  - Made the column `company_id` on table `Training` required. This step will fail if there are existing NULL values in that column.
  - Made the column `company_id` on table `audit_logs` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "DocumentTemplate" DROP CONSTRAINT "DocumentTemplate_company_id_fkey";

-- DropForeignKey
ALTER TABLE "Training" DROP CONSTRAINT "Training_company_id_fkey";

-- DropForeignKey
ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_logs_company_id_fkey";

-- AlterTable
ALTER TABLE "DocumentTemplate" ALTER COLUMN "company_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "Training" ALTER COLUMN "company_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "audit_logs" ALTER COLUMN "company_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Training" ADD CONSTRAINT "Training_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentTemplate" ADD CONSTRAINT "DocumentTemplate_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
