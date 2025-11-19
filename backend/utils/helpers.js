const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Calculate price with seasonal pricing
async function calculatePrice(basePrice, date, isWeekend = false) {
  const pricingRules = await prisma.seasonalPricing.findMany({
    where: {
      startDate: { lte: date },
      endDate: { gte: date },
      OR: [
        { isWeekend: false },
        { isWeekend: isWeekend }
      ]
    },
    orderBy: { multiplier: 'desc' }
  });

  let finalPrice = basePrice;
  
  // Apply the highest applicable multiplier
  if (pricingRules.length > 0) {
    finalPrice = basePrice * pricingRules[0].multiplier;
  }

  return Math.round(finalPrice * 100) / 100; // Round to 2 decimal places
}

// Check if date is weekend
function isWeekend(date) {
  const day = new Date(date).getDay();
  return day === 0 || day === 6;
}

// Format date for database
function formatDate(date) {
  return new Date(date).toISOString().split('T')[0];
}

module.exports = {
  calculatePrice,
  isWeekend,
  formatDate
};

