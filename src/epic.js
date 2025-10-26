// Fetches currently free games from Epic Games Store using the public freeGamesPromotions endpoint
// Returns an array of offer objects similar to Catalog.searchStore.elements

const BASE_URL = 'https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions';

function isNowFree(offer) {
  // Prefer explicit discount price
  const discountPrice = offer?.price?.totalPrice?.discountPrice;
  if (typeof discountPrice === 'number' && discountPrice === 0) return true;

  // Fallback: promotionalOffers with 100% discount (percentage 0 indicates full discount in some payloads)
  const promos = offer?.promotions?.promotionalOffers?.[0]?.promotionalOffers || [];
  const now = Date.now();
  return promos.some(p => {
    const start = new Date(p.startDate).getTime();
    const end = new Date(p.endDate).getTime();
    const pct = p.discountSetting?.discountPercentage;
    return now >= start && now <= end && (pct === 0 || pct === 100);
  });
}

export async function getFreeGames({ country = 'IN', locale = 'en-US' } = {}) {
  const url = `${BASE_URL}?locale=${encodeURIComponent(locale)}&country=${encodeURIComponent(country)}&allowCountries=${encodeURIComponent(country)}`;
  const res = await fetch(url, { headers: { 'accept': 'application/json' } });
  if (!res.ok) {
    throw new Error(`Epic API error ${res.status}`);
  }
  const payload = await res.json();
  const elements = payload?.data?.Catalog?.searchStore?.elements || [];

  // Filter currently free
  const freeNow = elements.filter(isNowFree);

  // Normalize minimal fields the bot uses
  return freeNow.map(e => ({
    id: e.id,
    title: e.title,
    description: e.description,
    keyImages: e.keyImages || [],
    productSlug: e.productSlug,
    urlSlug: e.urlSlug,
    catalogNs: e.catalogNs,
    price: e.price,
    promotions: e.promotions,
  }));
}
