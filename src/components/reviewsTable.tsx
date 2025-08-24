'use client';

import { useMemo, useCallback, useState } from 'react';
import _ from 'lodash';
import { format, parseISO } from 'date-fns';
import { Dispatch, SetStateAction } from 'react';
import { ReviewInterface } from '@/types/interfaces/review';
import { storage } from '@/lib/storage';

interface ReviewsTableProps {
    reviews: ReviewInterface[];
    selectedListing: string | null;
    filterType: string;
    filterStatus: string;
    filterChannel: string;
    minRating: number | null;
    dateFrom: string;
    dateTo: string;
    sortBy: 'date' | 'rating';
    sortOrder: 'asc' | 'desc';
    approvedIds: Set<number>;
    setApprovedIds: Dispatch<SetStateAction<Set<number>>>;
    setModalReview: Dispatch<SetStateAction<ReviewInterface | null>>;
    refreshSidebar: () => void;
}

export default function ReviewsTable({
    reviews,
    selectedListing,
    filterType,
    filterStatus,
    filterChannel,
    minRating,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    approvedIds,
    setApprovedIds,
    setModalReview,
    refreshSidebar,
}: ReviewsTableProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    // Filter and sort reviews
    const filteredReviews = useMemo(() => {
        let filtered = reviews.filter(r => !selectedListing || r.listingName === selectedListing);

        if (filterType) filtered = filtered.filter(r => r.type === filterType);

        if (filterStatus) filtered = filtered.filter(r => r.status === filterStatus);

        if (filterChannel) filtered = filtered.filter(r => (r.channel || 'Hostaway') === filterChannel);

        if (minRating !== null) filtered = filtered.filter(r => r.overallRating >= minRating);

        if (dateFrom) filtered = filtered.filter(r => parseISO(r.date) >= parseISO(dateFrom));

        if (dateTo) filtered = filtered.filter(r => parseISO(r.date) <= parseISO(dateTo));
        
        // Apply search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(r => 
                r.guestName.toLowerCase().includes(query) ||
                r.listingName.toLowerCase().includes(query) ||
                r.reviewText.toLowerCase().includes(query) ||
                r.type.toLowerCase().includes(query) ||
                r.status.toLowerCase().includes(query) ||
                (r.channel || '').toLowerCase().includes(query)
            );
        }
        
        return _.orderBy(filtered, [sortBy], [sortOrder]);
    }, [reviews, selectedListing, filterType, filterStatus, filterChannel, minRating, dateFrom, dateTo, sortBy, sortOrder, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
    const paginatedReviews = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredReviews.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredReviews, currentPage, itemsPerPage]);

    // Toggle approval status for a review
    const toggleApprove = useCallback((id: number) => {
        const currentlyApproved = approvedIds.has(id);
        const newApprovedIds = storage.toggleReviewApproval(id, currentlyApproved);
        
        setApprovedIds(newApprovedIds);
        refreshSidebar();
    }, [approvedIds, setApprovedIds, refreshSidebar]);

    // Get rating color based on value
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
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">Guest Reviews</h3>
                    <p className="text-sm text-gray-500">{filteredReviews.length} reviews found</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search Input */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search reviews..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 w-full sm:w-64"
                        />
                        <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    {/* Items per page selector */}
                    <select
                        value={itemsPerPage}
                        onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                        }}
                        className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300"
                    >
                        <option value={5}>5 per page</option>
                        <option value={10}>10 per page</option>
                        <option value={20}>20 per page</option>
                        <option value={50}>50 per page</option>
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="p-4 text-left text-sm font-medium text-gray-500">Guest & Property</th>
                            <th className="p-4 text-left text-sm font-medium text-gray-500">Date</th>
                            <th className="p-4 text-left text-sm font-medium text-gray-500">Rating</th>
                            <th className="p-4 text-left text-sm font-medium text-gray-500">Status</th>
                            <th className="p-4 text-center text-sm font-medium text-gray-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedReviews.map((review) => (
                            <tr key={review.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                                <td className="p-4">
                                    <div className="flex flex-col">
                                        <span className="font-medium text-gray-900">{review.guestName}</span>
                                        <span className="text-sm text-gray-500">{review.listingName}</span>
                                        <span className="text-xs text-gray-400 mt-1">{review.channel || 'Hostaway'}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className="text-sm text-gray-600">{format(parseISO(review.date), 'MMM dd, yyyy')}</span>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-semibold ${getRatingColor(review.overallRating)}`}>
                                            {review.overallRating.toFixed(1)}
                                        </span>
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
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
                                        {review.status}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center justify-center gap-3">
                                        <button
                                            onClick={() => setModalReview(review)}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm"
                                            title="View full review"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            View
                                        </button>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={approvedIds.has(review.id)}
                                                onChange={() => toggleApprove(review.id)}
                                                className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-600">Approve</span>
                                        </label>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Empty State */}
            {filteredReviews.length === 0 && (
                <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500">No reviews match your current filters</p>
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                        >
                            Clear search
                        </button>
                    )}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-6 border-t border-gray-200 gap-4">
                    <div className="text-sm text-gray-500">
                        Showing {Math.min(filteredReviews.length, (currentPage - 1) * itemsPerPage + 1)}-
                        {Math.min(currentPage * itemsPerPage, filteredReviews.length)} of {filteredReviews.length} reviews
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        
                        <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                                return (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-8 h-8 rounded-lg text-sm ${
                                        currentPage === page
                                            ? 'bg-gray-900 text-white'
                                            : 'text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                        </div>
                        
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}