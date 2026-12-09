import rawData from './doctoralia-reviews.json';

export interface DoctoraliaReviewItem {
  reviewId: string;
  authorName: string;
  dateLabel: string;
  verifiedTag: string;
  rating: number;
  text: string;
}

export interface DoctoraliaReviewsPayload {
  verified: boolean;
  rating: number;
  totalReviews: number;
  profileUrl: string;
  reviews: DoctoraliaReviewItem[];
}

export const DOCTORALIA_REVIEWS_DATA = rawData as DoctoraliaReviewsPayload;

export const VERIFIED_DOCTORALIA_REVIEWS: DoctoraliaReviewItem[] =
  DOCTORALIA_REVIEWS_DATA.reviews.filter((item) => item.rating === 5 && item.text.trim().length > 0);
