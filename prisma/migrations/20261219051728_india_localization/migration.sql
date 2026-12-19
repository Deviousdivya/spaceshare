-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "commissionGstCents" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "renterGstCents" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "currency" SET DEFAULT 'INR';

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "currency" SET DEFAULT 'INR';

-- AlterTable
ALTER TABLE "Space" ADD COLUMN     "pincode" TEXT,
ALTER COLUMN "country" SET DEFAULT 'IN',
ALTER COLUMN "currency" SET DEFAULT 'INR';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "gstin" TEXT;
