/*
  Warnings:

  - You are about to drop the column `aboutImageUrl` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `heroImageUrl` on the `Profile` table. All the data in the column will be lost.
  - You are about to drop the column `coverAlt` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `coverUrl` on the `Project` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Profile" DROP COLUMN "aboutImageUrl",
DROP COLUMN "heroImageUrl",
ADD COLUMN     "aboutImageId" UUID,
ADD COLUMN     "heroImageId" UUID;

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "coverAlt",
DROP COLUMN "coverUrl",
ADD COLUMN     "coverId" UUID;

-- CreateTable
CREATE TABLE "Media" (
    "id" UUID NOT NULL,
    "filename" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeoPage" (
    "page" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageId" UUID,

    CONSTRAINT "SeoPage_pkey" PRIMARY KEY ("page")
);

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_heroImageId_fkey" FOREIGN KEY ("heroImageId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_aboutImageId_fkey" FOREIGN KEY ("aboutImageId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeoPage" ADD CONSTRAINT "SeoPage_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
