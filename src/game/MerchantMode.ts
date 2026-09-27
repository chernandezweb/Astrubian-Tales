// Merchant Mode (Mode Marchand) System
// Allows players to pitch a merchant stall in Astrub Center, listing items/resources with custom prices.
// While adventuring or offline, simulated passersby & real players can purchase listed items,
// generating Kamas and a sales ledger.

export interface MerchantListing {
  id: string;
  itemId: string;
  itemName: string;
  itemEmoji: string;
  itemType: 'resource' | 'equipment';
  quantity: number;
  unitPriceKamas: number;
}

export interface MerchantSaleLog {
  id: string;
  itemName: string;
  itemEmoji: string;
  quantity: number;
  totalKamas: number;
  buyerName: string;
  timestamp: number;
}

export interface MerchantStallState {
  isActive: boolean;
  stallTitle: string;
  listings: MerchantListing[];
  salesLedger: MerchantSaleLog[];
  unclaimedEarningsKamas: number;
  lastSimulatedAt: number;
}

export const ASTRUB_MERCHANT_BUYERS = [
  'Goultard',
  'Joris',
  'Kerubim Crepin',
  'Amalia',
  'Yugo',
  'Sir Tristepin',
  'Ruel Stroud',
  'Evangelyne',
  'Otomaï',
  'Oto Mustam',
  'King Allister',
  'Danathor',
  'Ecaflip Gambler',
  'Enutrof Prospector',
  'Astrub Blacksmith',
];

export function getInitialMerchantStallState(): MerchantStallState {
  return {
    isActive: false,
    stallTitle: 'Astrub General Goods',
    listings: [],
    salesLedger: [],
    unclaimedEarningsKamas: 0,
    lastSimulatedAt: Date.now(),
  };
}

export function simulateMerchantSales(current: MerchantStallState): {
  updated: MerchantStallState;
  newSales: MerchantSaleLog[];
  earnedKamas: number;
} {
  if (!current.isActive || current.listings.length === 0) {
    return { updated: current, newSales: [], earnedKamas: 0 };
  }

  const now = Date.now();
  const elapsedMinutes = Math.min(60, Math.floor((now - current.lastSimulatedAt) / 60000));
  if (elapsedMinutes < 1) {
    return { updated: current, newSales: [], earnedKamas: 0 };
  }

  const newSales: MerchantSaleLog[] = [];
  let earnedKamas = 0;
  const remainingListings = [...current.listings];

  // Each minute elapsed has a chance of a customer buying an item
  for (let m = 0; m < elapsedMinutes; m++) {
    if (remainingListings.length === 0) break;
    // 35% chance per minute of a sale
    if (Math.random() < 0.35) {
      const targetIdx = Math.floor(Math.random() * remainingListings.length);
      const target = remainingListings[targetIdx];
      const qtySold = Math.min(target.quantity, Math.max(1, Math.floor(Math.random() * 5)));
      const saleRevenue = qtySold * target.unitPriceKamas;

      target.quantity -= qtySold;
      earnedKamas += saleRevenue;

      const randomBuyer = ASTRUB_MERCHANT_BUYERS[Math.floor(Math.random() * ASTRUB_MERCHANT_BUYERS.length)];
      newSales.push({
        id: 'sale_' + Math.random().toString(36).substring(2, 9),
        itemName: target.itemName,
        itemEmoji: target.itemEmoji,
        quantity: qtySold,
        totalKamas: saleRevenue,
        buyerName: randomBuyer,
        timestamp: Date.now(),
      });

      if (target.quantity <= 0) {
        remainingListings.splice(targetIdx, 1);
      }
    }
  }

  return {
    updated: {
      ...current,
      listings: remainingListings,
      salesLedger: [...newSales, ...current.salesLedger].slice(0, 50),
      unclaimedEarningsKamas: current.unclaimedEarningsKamas + earnedKamas,
      lastSimulatedAt: now,
    },
    newSales,
    earnedKamas,
  };
}
