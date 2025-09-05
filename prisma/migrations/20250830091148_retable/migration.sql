/*
  Warnings:

  - You are about to drop the `templateelement` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `templateelement` DROP FOREIGN KEY `TemplateElement_templateId_fkey`;

-- AlterTable
ALTER TABLE `template` ADD COLUMN `htmlCode` JSON NULL;

-- DropTable
DROP TABLE `templateelement`;
