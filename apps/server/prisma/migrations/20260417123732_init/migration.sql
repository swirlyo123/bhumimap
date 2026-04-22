-- CreateTable
CREATE TABLE "parcels" (
    "id" TEXT NOT NULL,
    "survey_number" TEXT NOT NULL,
    "sub_division" TEXT,
    "village" TEXT NOT NULL,
    "hobli" TEXT,
    "taluk" TEXT NOT NULL DEFAULT 'Devanahalli',
    "district" TEXT NOT NULL DEFAULT 'Bangalore Urban',
    "state" TEXT NOT NULL DEFAULT 'Karnataka',
    "owner_name" TEXT,
    "owner_father_name" TEXT,
    "owner_address" TEXT,
    "ownership_type" TEXT,
    "total_area_acres" DOUBLE PRECISION,
    "total_area_guntas" DOUBLE PRECISION,
    "total_area_sqft" DOUBLE PRECISION,
    "land_type" TEXT,
    "land_use" TEXT,
    "soil_type" TEXT,
    "assessment_number" TEXT,
    "phani_number" TEXT,
    "annual_rent" DOUBLE PRECISION,
    "cess" DOUBLE PRECISION,
    "guidance_value" DOUBLE PRECISION,
    "encumbrances" JSONB,
    "mutations" JSONB,
    "court_cases" JSONB,
    "data_source" TEXT,
    "confidence" DOUBLE PRECISION DEFAULT 0,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parcels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploads" (
    "id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_type" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "processing_log" JSONB,
    "extracted_data" JSONB,
    "error_message" TEXT,
    "document_type" TEXT,
    "village_name" TEXT,
    "notes" TEXT,
    "parcels_created" INTEGER NOT NULL DEFAULT 0,
    "parcels_updated" INTEGER NOT NULL DEFAULT 0,
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parcel_uploads" (
    "parcel_id" TEXT NOT NULL,
    "upload_id" TEXT NOT NULL,

    CONSTRAINT "parcel_uploads_pkey" PRIMARY KEY ("parcel_id","upload_id")
);

-- CreateIndex
CREATE INDEX "parcels_village_idx" ON "parcels"("village");

-- CreateIndex
CREATE INDEX "parcels_taluk_idx" ON "parcels"("taluk");

-- CreateIndex
CREATE INDEX "parcels_owner_name_idx" ON "parcels"("owner_name");

-- CreateIndex
CREATE UNIQUE INDEX "parcels_survey_number_sub_division_village_key" ON "parcels"("survey_number", "sub_division", "village");

-- AddForeignKey
ALTER TABLE "parcel_uploads" ADD CONSTRAINT "parcel_uploads_parcel_id_fkey" FOREIGN KEY ("parcel_id") REFERENCES "parcels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parcel_uploads" ADD CONSTRAINT "parcel_uploads_upload_id_fkey" FOREIGN KEY ("upload_id") REFERENCES "uploads"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
