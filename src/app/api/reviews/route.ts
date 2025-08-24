import { NextRequest, NextResponse } from 'next/server';
import mockReviews from "@/lib/mockReviews.json";

interface RawReview {
    id: number;
    type: string;
    status: string;
    rating: number | null;
    publicReview: string;
    reviewCategory: Array<{ category: string; rating: number }>;
    submittedAt: string;
    guestName: string;
    listingName: string;
}

interface NormalizedReview {
    id: number;
    listingName: string;
    guestName: string;
    type: string;
    status: string;
    overallRating: number;
    categories: { [key: string]: number };
    reviewText: string;
    date: string;
    channel: string;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const listingName = searchParams.get('listing');

        const rawData: { status: string; result: RawReview[] } = mockReviews;

        if (rawData.status !== 'success') {
            return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
        }

        // Filtering by listing name if provided
        let filteredReviews = rawData.result;
        if (listingName) {
            filteredReviews = filteredReviews.filter(review => 
                review.listingName === decodeURIComponent(listingName)
        );
        }

        const normalizedReviews: NormalizedReview[] = filteredReviews.map(review => ({
            id: review.id,
            listingName: review.listingName,
            guestName: review.guestName,
            type: review.type,
            status: review.status,
            overallRating: review.rating ?? review.reviewCategory.reduce((sum, cat) => sum + cat.rating, 0) / review.reviewCategory.length,
            categories: Object.fromEntries(review.reviewCategory.map(cat => [cat.category, cat.rating])),
            reviewText: review.publicReview,
            date: review.submittedAt,
            channel: 'Hostaway',
        }));

        return NextResponse.json({ reviews: normalizedReviews });
    } catch (error) {
        console.error('Error processing reviews:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}