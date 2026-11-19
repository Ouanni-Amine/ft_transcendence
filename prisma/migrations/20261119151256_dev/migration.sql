/*
  Warnings:

  - You are about to drop the `Friendship` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PasswordResetToken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Session` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Friendship" DROP CONSTRAINT "Friendship_receiverId_fkey";

-- DropForeignKey
ALTER TABLE "Friendship" DROP CONSTRAINT "Friendship_requesterId_fkey";

-- DropForeignKey
ALTER TABLE "PasswordResetToken" DROP CONSTRAINT "PasswordResetToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "Session" DROP CONSTRAINT "Session_userId_fkey";

-- DropIndex
DROP INDEX "Account_userId_idx";

-- DropIndex
DROP INDEX "Answer_questionId_idx";

-- DropIndex
DROP INDEX "Form_organizationId_status_idx";

-- DropIndex
DROP INDEX "Notification_userId_readAt_createdAt_idx";

-- DropIndex
DROP INDEX "NotificationPreference_userId_idx";

-- DropIndex
DROP INDEX "NotificationPreference_userId_type_key";

-- DropIndex
DROP INDEX "OrgMember_organizationId_idx";

-- DropIndex
DROP INDEX "OrgMember_userId_idx";

-- DropIndex
DROP INDEX "OrganizationInvitation_organizationId_email_idx";

-- DropIndex
DROP INDEX "OrganizationInvitation_organizationId_status_idx";

-- DropIndex
DROP INDEX "Question_formId_position_idx";

-- DropIndex
DROP INDEX "QuestionOption_questionId_position_idx";

-- DropIndex
DROP INDEX "Submission_formId_submittedAt_idx";

-- AlterTable
ALTER TABLE "Form" ADD COLUMN     "insightsId" TEXT;

-- DropTable
DROP TABLE "Friendship";

-- DropTable
DROP TABLE "PasswordResetToken";

-- DropTable
DROP TABLE "Session";

-- DropEnum
DROP TYPE "FriendshipStatus";

-- CreateTable
CREATE TABLE "Insights" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "visits" INTEGER NOT NULL DEFAULT 0,
    "completed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Insights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Insights_formId_key" ON "Insights"("formId");

-- AddForeignKey
ALTER TABLE "Insights" ADD CONSTRAINT "Insights_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
