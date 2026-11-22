-- CreateTable
CREATE TABLE "mountains" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "elevation" INTEGER NOT NULL,
    "difficulty" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "mountains_pkey" PRIMARY KEY ("id")
);
