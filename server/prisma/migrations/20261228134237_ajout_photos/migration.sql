-- AlterTable
ALTER TABLE "Evenement" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Lieu" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];
