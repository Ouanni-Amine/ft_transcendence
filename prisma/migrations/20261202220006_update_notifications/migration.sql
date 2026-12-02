-- DropIndex
DROP INDEX "User_username_key";

-- DropTable
DROP TABLE "NotificationPreference";

-- AlterEnum
BEGIN;
CREATE TYPE "NotificationType_new" AS ENUM (
  'SUBMISSION_RECEIVED',
  'SUBMISSION_DELETED',
  'ORGANIZATION_INVITED',
  'INVITATION_ACCEPTED',
  'INVITATION_REJECTED',
  'FORM_CREATED',
  'FORM_UPDATED',
  'FORM_DELETED',
  'MEMBER_ROLE_CHANGED'
);

ALTER TABLE "Notification"
ALTER COLUMN "type" TYPE "NotificationType_new"
USING (
  CASE
    WHEN "type"::text = 'RESPONSE_RECEIVED' THEN 'SUBMISSION_RECEIVED'
    ELSE "type"::text
  END::"NotificationType_new"
);

ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";
COMMIT;

-- Old account-level notifications have no organization and no longer fit the model.
DELETE FROM "Notification" WHERE "organizationId" IS NULL;

-- AlterTable
ALTER TABLE "Notification"
DROP COLUMN "entityId",
DROP COLUMN "entityType",
DROP COLUMN "readAt",
ADD COLUMN "isRead" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "organizationId" SET NOT NULL;

-- AlterTable
ALTER TABLE "User"
DROP COLUMN "avatarUrl",
DROP COLUMN "lastSeenAt",
DROP COLUMN "username";
