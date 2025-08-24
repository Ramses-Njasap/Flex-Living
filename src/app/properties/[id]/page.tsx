'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { ReviewInterface } from '@/types/interfaces/review';
import { storage } from '@/lib/storage';

interface PropertyDetails {
  id: number;
  name: string;
  description: string;
  amenities: string[];
  images: string[];
  averageRating: number;
  totalReviews: number;
}

const PropertyContent = () => {
  const { id } = useParams();
  const [property, setProperty] = useState<PropertyDetails | null>(null);
  const [reviews, setReviews] = useState<ReviewInterface[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPropertyDetails() {
      try {
        const [propertyId, listingName] = (id as string).split('-');
        const listingNameDecoded = decodeURIComponent(listingName);

        const propertyRes = await fetch(`/api/properties/${propertyId}`);
        let propertyData;

        if (propertyRes.ok) {
          propertyData = await propertyRes.json();
        } else {
          propertyData = {
            id: parseInt(propertyId),
            name: listingNameDecoded,
            description: `Beautiful property located at ${listingNameDecoded}.`,
            amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning'],
            images: [],
            averageRating: 4.5,
            totalReviews: 0,
          };
        }

        setProperty(propertyData);

        const reviewsRes = await fetch(`/api/reviews?listing=${encodeURIComponent(listingNameDecoded)}`);

        if (!reviewsRes.ok) {
          throw new Error('Failed to fetch reviews');
        }

        const reviewsData = await reviewsRes.json();

        if (!reviewsData.reviews) {
          throw new Error('Invalid reviews response format');
        }

        const approvedIds = storage.getApprovedReviews();
        const approvedReviews = reviewsData.reviews.filter((review: ReviewInterface) =>
          approvedIds.has(review.id)
        );

        setProperty((prev) =>
          prev
            ? {
                ...prev,
                totalReviews: approvedReviews.length,
                averageRating:
                  approvedReviews.length > 0
                    ? approvedReviews.reduce((sum: number, r: ReviewInterface) => sum + r.overallRating, 0) /
                      approvedReviews.length
                    : 0,
              }
            : null
        );

        setReviews(approvedReviews);
      } catch (error) {
        console.error('Error fetching property details:', error);
        setError('Failed to load property details. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchPropertyDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md">
          <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0114 0z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Property</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Property not found</h1>
          <p className="text-gray-600">The requested property could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-semibold text-gray-900">{property.name}</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-200 rounded-2xl h-96 flex items-center justify-center mb-8">
          <div className="text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <p className="text-gray-500">Property images coming soon</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Average Rating</h3>
            <p className="text-3xl font-semibold text-gray-900">{property.averageRating.toFixed(1)}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Reviews</h3>
            <p className="text-3xl font-semibold text-gray-900">{property.totalReviews}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Property ID</h3>
            <p className="text-3xl font-semibold text-gray-900">{property.id}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
          <p className="text-gray-700 leading-relaxed">{property.description}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Amenities</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {property.amenities.map((amenity, index) => (
              <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm text-gray-700">{amenity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Guest Reviews ({reviews.length})</h2>

          {reviews.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
              <p className="text-gray-500">No approved reviews yet for this property.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="p-4 border border-gray-100 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-gray-900">{review.guestName}</span>
                    <span className="text-sm text-gray-500">{new Date(review.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-4 h-4 ${review.overallRating >= star * 2 ? 'text-amber-400' : 'text-gray-300'}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{review.overallRating.toFixed(1)}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const PropertyPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen bg-gray-50">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Loading property details...</p>
          </div>
        </div>
      }
    >
      <PropertyContent />
    </Suspense>
  );
}

export default PropertyPage