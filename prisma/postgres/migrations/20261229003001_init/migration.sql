-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Round" (
    "id" TEXT NOT NULL,
    "ownerHash" TEXT NOT NULL,
    "linkHash" TEXT NOT NULL,
    "form" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "open" BOOLEAN NOT NULL DEFAULT true,
    "answered" INTEGER NOT NULL DEFAULT 0,
    "averages" JSONB,

    CONSTRAINT "Round_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Answer" (
    "id" TEXT NOT NULL,
    "roundId" TEXT NOT NULL,
    "withdrawHash" TEXT NOT NULL,
    "totals" JSONB NOT NULL,

    CONSTRAINT "Answer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Round_ownerHash_key" ON "Round"("ownerHash");

-- CreateIndex
CREATE UNIQUE INDEX "Round_linkHash_key" ON "Round"("linkHash");

-- CreateIndex
CREATE INDEX "Round_expiresAt_idx" ON "Round"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "Answer_withdrawHash_key" ON "Answer"("withdrawHash");

-- CreateIndex
CREATE INDEX "Answer_roundId_idx" ON "Answer"("roundId");

-- AddForeignKey
ALTER TABLE "Answer" ADD CONSTRAINT "Answer_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "Round"("id") ON DELETE CASCADE ON UPDATE CASCADE;

