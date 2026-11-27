import type { GoogleReviewItem, GoogleReviewsPayload } from '../src/data/googleReviews';

export interface ExpectedBusinessAnchors {
  nameToken?: string;
  city?: string;
  phoneDigits?: string;
  domain?: string;
}

export interface PlaceAnchorCandidate {
  displayName?: { text?: string } | string;
  name?: string;
  title?: string;
  formattedAddress?: string;
  address?: string;
  websiteUri?: string;
  website?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  phone?: string;
}

export function verifyExactBusinessMatch(
  place?: PlaceAnchorCandidate,
  expected?: ExpectedBusinessAnchors
): boolean;

export function selectLatestFiveStarWindow(
  incomingReviews?: Array<Record<string, unknown>>,
  existingPool?: Array<Record<string, unknown>>,
  options?: { fetchLimit?: number; displayLimit?: number }
): {
  recentPool: GoogleReviewItem[];
  fiveStarLatest: GoogleReviewItem[];
};

export function fetchLatest50GoogleReviews(
  config?: {
    placeId?: string;
    dataId?: string;
    serpApiKey?: string;
    outscraperApiKey?: string;
    gbpAccessToken?: string;
    gbpLocationName?: string;
    googlePlacesApiKey?: string;
    fetchLimit?: number;
    displayLimit?: number;
    existingPool?: Array<Record<string, unknown>>;
    fallbackRating?: number;
    fallbackCount?: number;
    businessName?: string;
    expected?: ExpectedBusinessAnchors;
  },
  fetchImpl?: typeof fetch
): Promise<GoogleReviewsPayload>;
