-- AlterTable
ALTER TABLE "User" ADD COLUMN "googleId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- AlterTable
ALTER TABLE "QuestionBank" RENAME COLUMN "mode" TO "type";
