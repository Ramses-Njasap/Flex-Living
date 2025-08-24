'use client';

import { format, parseISO } from 'date-fns';
import { ReviewInterface } from '@/types/interfaces/review';

// Props for the ReviewModal component
interface ReviewModalProps {
    review: ReviewInterface;
    setModalReview: (review: ReviewInterface | null) => void;
}

// ReviewModal component for displaying detailed review information
export default function ReviewModal({ review, setModalReview }: ReviewModalProps) {
    // Getting rating color based on value
    const getRatingColor = (rating: number) => {
        if (rating >= 8) return 'text-green-600';
        if (rating >= 6) return 'text-amber-600';
        return 'text-red-600';
    };

    // Get status color
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-amber-100 text-amber-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 p-4 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setModalReview(null)}
        >
            <div
                className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl border border-gray-200"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-900">Review Details</h2>
                        <p className="text-sm text-gray-500 mt-1">Complete review information</p>
                    </div>
                    <button
                        onClick={() => setModalReview(null)}
                        className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors duration-200"
                        aria-label="Close modal"
                    >
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-6">
                        {/* Guest and Property Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Guest</h3>
                                <p className="text-lg font-semibold text-gray-900">{review.guestName}</p>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Property</h3>
                                <p className="text-lg font-semibold text-gray-900">{review.listingName}</p>
                            </div>
                        </div>

                        {/* Rating and Status */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Overall Rating</h3>
                                <div className="flex items-center gap-3">
                                    <span className={`text-2xl font-bold ${getRatingColor(review.overallRating)}`}>
                                        {review.overallRating.toFixed(1)}
                                    </span>
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <svg
                                                key={star}
                                                className={`w-5 h-5 ${review.overallRating >= star * 2 ? 'text-amber-400' : 'text-gray-300'}`}
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Status</h3>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(review.status)}`}>
                                    {review.status}
                                </span>
                            </div>
                        </div>

                        {/* Date and Channel */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Date</h3>
                                <p className="text-gray-900">{format(parseISO(review.date), 'MMMM dd, yyyy')}</p>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Channel</h3>
                                <p className="text-gray-900">{review.channel || 'Hostaway'}</p>
                            </div>
                        </div>

                        {/* Review Type */}
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-1">Review Type</h3>
                            <p className="text-gray-900">{review.type}</p>
                        </div>

                        {/* Review Text */}
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-3">Review Content</h3>
                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
                            </div>
                        </div>

                        {/* Category Ratings */}
                        {Object.keys(review.categories).length > 0 && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-3">Category Ratings</h3>
                                <div className="space-y-3">
                                    {Object.entries(review.categories).map(([category, rating]) => (
                                        <div key={category} className="flex items-center justify-between">
                                            <span className="text-gray-700 font-medium">{category}</span>
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-gray-600 h-2 rounded-full" 
                                                    style={{ width: `${(rating / 10) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-sm font-semibold text-gray-600 w-8">{rating}</span>
                                        </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50">
                <button
                    onClick={() => setModalReview(null)}
                    className="w-full bg-gray-900 text-white py-3 px-4 rounded-xl hover:bg-gray-800 transition-colors duration-200 font-medium"
                >
                    Close Review
                </button>
                </div>
            </div>
        </div>
    );
}