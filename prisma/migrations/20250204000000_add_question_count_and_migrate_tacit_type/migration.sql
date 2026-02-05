-- AlterTable: GameRoom 增加 questionIds（本局选中的题目 ID 列表）
ALTER TABLE "GameRoom" ADD COLUMN "questionIds" JSONB;

-- Data migration: 将现有默契题库 type 从 tacit 迁移为 tacit_room
UPDATE "QuestionBank" SET "type" = 'tacit_room' WHERE "type" = 'tacit';
