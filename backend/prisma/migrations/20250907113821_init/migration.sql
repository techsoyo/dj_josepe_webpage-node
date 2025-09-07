/*
  Warnings:

  - You are about to drop the column `size` on the `GalleryPhoto` table. All the data in the column will be lost.
  - Added the required column `mime` to the `GalleryPhoto` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GalleryPhoto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "filename" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "mime" TEXT NOT NULL,
    "sizeOriginal" INTEGER,
    "sizeMedium" INTEGER,
    "sizeThumb" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "thumbDataUri" TEXT,
    "authorId" INTEGER,
    CONSTRAINT "GalleryPhoto_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_GalleryPhoto" ("authorId", "createdAt", "description", "filename", "hash", "id", "isPublic", "path", "thumbDataUri", "title") SELECT "authorId", "createdAt", "description", "filename", "hash", "id", "isPublic", "path", "thumbDataUri", "title" FROM "GalleryPhoto";
DROP TABLE "GalleryPhoto";
ALTER TABLE "new_GalleryPhoto" RENAME TO "GalleryPhoto";
CREATE UNIQUE INDEX "GalleryPhoto_hash_key" ON "GalleryPhoto"("hash");
CREATE INDEX "GalleryPhoto_createdAt_idx" ON "GalleryPhoto"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
