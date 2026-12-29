-- CreateTable
CREATE TABLE "conversion" (
    "id" SERIAL NOT NULL,
    "km" VARCHAR(9) NOT NULL,
    "miles" DECIMAL(8,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversion_pkey" PRIMARY KEY ("id")
);
