/* Google reviews.
   reviews.json is refreshed every morning from the Google Business Profile by scripts/fetch-reviews.mjs
   (.github/workflows/google-reviews.yml), and the site is rebuilt when it changes.
   The reviews section on the home page, its footer link and the chat's link to it only appear once the profile
   has showAt reviews. Until then the footer and the Google icon link the profile, so clients can still find it
   and leave a review. The rating and the count are Google's own; the cards show reviews with minStars or more. */
import raw from './reviews.json';

export const googleReviews = {
  profileUrl: 'https://share.google/rtqC5IU0HNAFjxrHq',
  showAt: 8,
  minStars: 4,
};

export type GoogleReview = { author: string; authorUrl: string; photo: string; rating: number; when: string; time: string; text: string; link: string };
export type GoogleReviewData = { source: string; placeId: string; name: string; rating: number | null; total: number; mapsUrl: string; writeReviewUrl: string; reviews: GoogleReview[]; updated: string };

export const reviewData = raw as unknown as GoogleReviewData;
export const shownReviews = reviewData.reviews.filter((r) => r.text && r.rating >= googleReviews.minStars);
export const showReviews = reviewData.total >= googleReviews.showAt && shownReviews.length > 0;
