-- DropForeignKey
ALTER TABLE `templatevariable` DROP FOREIGN KEY `TemplateVariable_templateId_fkey`;

-- DropIndex
DROP INDEX `TemplateVariable_templateId_fkey` ON `templatevariable`;

-- AddForeignKey
ALTER TABLE `TemplateVariable` ADD CONSTRAINT `TemplateVariable_templateId_fkey` FOREIGN KEY (`templateId`) REFERENCES `Template`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
