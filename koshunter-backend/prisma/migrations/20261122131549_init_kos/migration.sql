-- CreateTable
CREATE TABLE "Kos" (
    "id" SERIAL NOT NULL,
    "namaKos" TEXT NOT NULL,
    "hargaPerBulan" INTEGER NOT NULL,
    "tipeKos" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "tersedia" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kos_namaKos_key" ON "Kos"("namaKos");
