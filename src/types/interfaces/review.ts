export interface ReviewInterface {
  id: number;
  listingName: string;
  guestName: string;
  type: string;
  status: string;
  overallRating: number;
  categories: { [key: string]: number };
  reviewText: string;
  date: string;
  channel?: string;
}
