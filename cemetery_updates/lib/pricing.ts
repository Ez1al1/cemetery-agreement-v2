import type { PricingBreakdown, SelectedServices } from '@/types/agreement';

export const PRICES = {
  PLOT: 5500,
  BURIAL_SINGLE: 1800,
  BURIAL_DOUBLE: 2000,
  SATURDAY_SURCHARGE: 700,
  OVERTIME_RATE: 300,
  HEADSTONE_PACKAGE: 3500,
} as const;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function hasSelectedService(services: SelectedServices): boolean {
  return services.plot || services.burialType !== 'none' || services.headstone;
}

export function calculatePricing(services: SelectedServices): PricingBreakdown {
  const items: PricingBreakdown['items'] = [];
  let subtotal = 0;

  if (services.plot) {
    items.push({
      label: 'Grave plot',
      amount: PRICES.PLOT,
      note: `Includes perpetual care contribution (${formatCurrency(PRICES.PLOT * 0.25)})`,
    });
    subtotal += PRICES.PLOT;
  }

  if (services.burialType === 'single') {
    items.push({ label: 'Single depth burial', amount: PRICES.BURIAL_SINGLE });
    subtotal += PRICES.BURIAL_SINGLE;
  }

  if (services.burialType === 'double') {
    items.push({ label: 'Double depth burial', amount: PRICES.BURIAL_DOUBLE });
    subtotal += PRICES.BURIAL_DOUBLE;
  }

  if (services.burialType !== 'none' && services.burialDay === 'saturday') {
    items.push({
      label: 'Saturday surcharge',
      amount: PRICES.SATURDAY_SURCHARGE,
      note: `Overtime after 12:00 PM is billed separately at ${formatCurrency(PRICES.OVERTIME_RATE)}/hour`,
    });
    subtotal += PRICES.SATURDAY_SURCHARGE;
  }

  if (services.burialType !== 'none' && services.burialDay === 'sunday_holiday') {
    const base = services.burialType === 'single' ? PRICES.BURIAL_SINGLE : PRICES.BURIAL_DOUBLE;
    items.push({
      label: 'Sunday / holiday adjustment',
      amount: base,
      note: 'Sunday and holiday burials are billed at double the standard burial rate',
    });
    subtotal += base;
  }

  if (services.headstone) {
    items.push({
      label: 'Headstone package',
      amount: PRICES.HEADSTONE_PACKAGE,
      note: 'Includes one standard headstone, foundation, and up to 90 characters',
    });
    subtotal += PRICES.HEADSTONE_PACKAGE;
  }

  return { items, subtotal };
}
