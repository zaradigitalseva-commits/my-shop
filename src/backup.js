import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch
} from "firebase/firestore";

const BACKUP_FORMAT = "MY_SHOP_BACKUP_V1";
const COLLECTIONS = ["bills", "products", "stockMovements", "expenses", "customers", "counters", "offers"];

function serialize(value) {
  if (value && typeof value.toDate === "function") {
    return { __myShopTimestamp: value.toDate().toISOString() };
  }
  if (value instanceof Date) {
    return { __myShopTimestamp: value.toISOString() };
  }
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, serialize(item)]));
  }
  return value;
}

function revive(value) {
  if (Array.isArray(value)) return value.map(revive);
  if (value && typeof value === "object") {
    if (Object.keys(value).length === 1 && typeof value.__myShopTimestamp === "string") {
      const date = new Date(value.__myShopTimestamp);
      if (Number.isNaN(date.getTime())) throw new Error("Backup contains an invalid date.");
      return Timestamp.fromDate(date);
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)]));
  }
  return value;
}

function pick(data, keys) {
  return Object.fromEntries(keys.filter(key => data[key] !== undefined).map(key => [key, data[key]]));
}

export async function downloadShopBackup(db, shopId, shop) {
  if (!shopId || !shop || shop.id !== shopId) throw new Error("Shop details are not ready.");
  const snapshots = await Promise.all(
    COLLECTIONS.map(name => getDocs(collection(db, "shops", shopId, name)))
  );
  const collections = {};
  COLLECTIONS.forEach((name, index) => {
    collections[name] = snapshots[index].docs.map(snapshot => ({
      id: snapshot.id,
      data: serialize(snapshot.data())
    }));
  });
  const profile = pick(shop, [
    "shopName", "ownerName", "mobile", "whatsapp", "shopType",
    "serviceName", "serviceItems", "address", "city", "state"
  ]);
  const payload = {
    format: BACKUP_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    shopId,
    shop: serialize(profile),
    collections
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "MY-SHOP-Backup-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return COLLECTIONS.reduce((sum, name) => sum + collections[name].length, 0);
}

export async function restoreShopBackup(db, shopId, shop, file) {
  if (!shopId || !shop || shop.id !== shopId) throw new Error("Shop details are not ready.");
  if (!file) throw new Error("Choose a backup file first.");
  const parsed = revive(JSON.parse(await file.text()));
  if (parsed?.format !== BACKUP_FORMAT || parsed?.version !== 1) {
    throw new Error("This is not a supported MY SHOP backup file.");
  }
  if (parsed.shopId !== shopId) {
    throw new Error("This backup belongs to a different shop. Restore was stopped to protect your data.");
  }
  if (!parsed.collections || typeof parsed.collections !== "object") {
    throw new Error("Backup data is incomplete.");
  }

  const existingSnapshots = await Promise.all(
    COLLECTIONS.map(name => getDocs(collection(db, "shops", shopId, name)))
  );
  const existingIds = Object.fromEntries(COLLECTIONS.map((name, index) => [
    name, new Set(existingSnapshots[index].docs.map(snapshot => snapshot.id))
  ]));
  const operations = [];
  let skipped = 0;

  const schemas = {
    bills: ["billNo","customerName","customerMobile","items","itemName","qty","price","discount","discountType","discountValue","total","paid","due","paymentHistory","createdAt","createdBy"],
    products: ["name","unit","purchasePrice","salePrice","stock","createdAt","updatedAt"],
    stockMovements: ["productId","productName","unit","oldStock","newStock","delta","reason","billId","billNo","createdAt","createdBy"],
    expenses: ["title","category","amount","date","note","createdAt","createdBy","cancelled","cancelledAt","cancelledBy"],
    customers: ["name","mobile","lastBillAt","updatedAt"],
    counters: ["lastNumber","updatedAt"]
  };

  for (const name of COLLECTIONS) {
    const rows = Array.isArray(parsed.collections[name]) ? parsed.collections[name] : [];
    for (const row of rows) {
      if (!row || typeof row.id !== "string" || !row.id || row.id.includes("/") || !row.data || typeof row.data !== "object") {
        skipped++;
        continue;
      }
      if (existingIds[name].has(row.id)) {
        skipped++;
        continue;
      }
      let data = row.data;
      if (name === "offers") {
        if (data.active !== true || typeof data.title !== "string" || !data.title.trim()) {
          skipped++;
          continue;
        }
        data = {
          title: data.title,
          description: String(data.description || ""),
          validUntil: String(data.validUntil || ""),
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: shopId
        };
      } else {
        data = pick(data, schemas[name] || []);
        if (name === "bills") {
          if (!data.customerName || !Array.isArray(data.items) || !data.items.length ||
              !Number.isFinite(Number(data.total)) || !Number.isFinite(Number(data.paid)) ||
              !Number.isFinite(Number(data.due)) || !data.createdAt) {
            skipped++;
            continue;
          }
          data.createdBy = shopId;
        } else if (name === "products") {
          if (!data.name || !data.unit || !data.createdAt) {
            skipped++;
            continue;
          }
          data.updatedAt = serverTimestamp();
        } else if (name === "stockMovements") {
          if (!data.productId || !data.productName || !data.createdAt) {
            skipped++;
            continue;
          }
          data.createdBy = shopId;
        } else if (name === "expenses") {
          if (!data.title || !data.date || !data.createdAt) {
            skipped++;
            continue;
          }
          data.createdBy = shopId;
        } else if (name === "customers") {
          if (!data.name || !data.mobile || !data.lastBillAt) {
            skipped++;
            continue;
          }
          data.updatedAt = serverTimestamp();
        } else if (name === "counters") {
          if (row.id !== "bill-number" || !Number.isInteger(data.lastNumber) || data.lastNumber < 1) {
            skipped++;
            continue;
          }
          data.updatedAt = serverTimestamp();
        }
        data.restoredAt = serverTimestamp();
      }
      operations.push({ ref: doc(db, "shops", shopId, name, row.id), data });
    }
  }

  let restored = 0;
  for (let offset = 0; offset < operations.length; offset += 400) {
    const batch = writeBatch(db);
    const slice = operations.slice(offset, offset + 400);
    slice.forEach(operation => batch.set(operation.ref, operation.data));
    await batch.commit();
    restored += slice.length;
  }

  const profile = parsed.shop || {};
  const profileUpdate = pick(profile, [
    "shopName", "ownerName", "mobile", "whatsapp", "shopType",
    "serviceName", "serviceItems", "address", "city", "state"
  ]);
  if (Object.keys(profileUpdate).length && shop.status === "APPROVED") {
    profileUpdate.profileUpdatedAt = serverTimestamp();
    await updateDoc(doc(db, "shops", shopId), profileUpdate);
  }
  return { restored, skipped };
}
