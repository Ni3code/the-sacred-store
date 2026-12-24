import { DatabaseSync } from "node:sqlite";
import { assignShipment } from "../server/receipts.mjs";

const [id, courier, awb, trackingUrl, provider] = process.argv.slice(2);
if (!process.env.ORDERS_DB || !trackingUrl) throw new Error("Set ORDERS_DB and supply order ID, courier, AWB, tracking URL and optional provider");
const db = new DatabaseSync(process.env.ORDERS_DB);
try {
  assignShipment(db, id, {courier, awb, trackingUrl, provider});
} finally {
  db.close();
}
