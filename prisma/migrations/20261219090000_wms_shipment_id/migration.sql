-- The WMS shipment ID (man_number / pickup_num) on WMS shipped lines
ALTER TABLE "WmsCarton" ADD COLUMN "wmsShipmentId" TEXT;
