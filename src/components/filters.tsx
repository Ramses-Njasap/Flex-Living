'use client';

import { Dispatch, SetStateAction } from 'react';
import { ReviewInterface } from '@/types/interfaces/review';

// Props for the Filters component
interface FiltersProps {
    reviews: ReviewInterface[];
    filterType: string;
    setFilterType: Dispatch<SetStateAction<string>>;
    filterStatus: string;
    setFilterStatus: Dispatch<SetStateAction<string>>;
    filterChannel: string;
    setFilterChannel: Dispatch<SetStateAction<string>>;
    minRating: number | null;
    setMinRating: Dispatch<SetStateAction<number | null>>;
    dateFrom: string;
    setDateFrom: Dispatch<SetStateAction<string>>;
    dateTo: string;
    setDateTo: Dispatch<SetStateAction<string>>;
    sortBy: 'date' | 'rating';
    setSortBy: Dispatch<SetStateAction<'date' | 'rating'>>;
    sortOrder: 'asc' | 'desc';
    setSortOrder: Dispatch<SetStateAction<'asc' | 'desc'>>;
}

// Filters component for selecting review criteria
export default function Filters({
    reviews,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    filterChannel,
    setFilterChannel,
    minRating,
    setMinRating,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
}: FiltersProps) {
    // Compute unique channels
    const uniqueChannels = [...new Set(reviews.map(r => r.channel || 'Hostaway'))];
    const uniqueTypes = [...new Set(reviews.map(r => r.type))];
    const uniqueStatuses = [...new Set(reviews.map(r => r.status))];

    return (
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">Filters & Sorting</h3>
                        <p className="text-sm text-gray-500">Refine your review analysis</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Filter by review type */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                    <select
                        value={filterType}
                        onChange={e => setFilterType(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    >
                            <option value="">All Types</option>
                        {uniqueTypes.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                
                {/* Filter by review status */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    >
                        <option value="">All Status</option>
                        {uniqueStatuses.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
                
                {/* Filter by channel */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Channel</label>
                    <select
                        value={filterChannel}
                        onChange={e => setFilterChannel(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    >
                        <option value="">All Channels</option>
                        {uniqueChannels.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
                
                {/* Filter by minimum rating */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Rating</label>
                    <input
                        type="number"
                        placeholder="0-10"
                        min="0"
                        max="10"
                        value={minRating || ''}
                        onChange={e => setMinRating(e.target.value ? Number(e.target.value) : null)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    />
                </div>
                
                {/* Filter by date range (from) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={e => setDateFrom(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    />
                </div>
                
                {/* Filter by date range (to) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={e => setDateTo(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    />
                </div>
                
                {/* Sort options */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                    <select
                        value={`${sortBy}-${sortOrder}`}
                        onChange={e => {
                            const [by, order] = e.target.value.split('-');
                            setSortBy(by as 'date' | 'rating');
                            setSortOrder(order as 'asc' | 'desc');
                        }}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-300 focus:border-gray-300 bg-white transition-all duration-200"
                    >
                        <option value="date-desc">Newest First</option>
                        <option value="date-asc">Oldest First</option>
                        <option value="rating-desc">Highest Rating</option>
                        <option value="rating-asc">Lowest Rating</option>
                    </select>
                </div>

                {/* Clear Filters Button */}
                <div className="flex items-end">
                    <button
                        onClick={() => {
                        setFilterType('');
                        setFilterStatus('');
                        setFilterChannel('');
                        setMinRating(null);
                        setDateFrom('');
                        setDateTo('');
                        setSortBy('date');
                        setSortOrder('desc');
                        }}
                        className="w-full p-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium"
                    >
                        Clear All
                    </button>
                </div>
            </div>

            {/* Active Filters Indicator */}
            {(filterType || filterStatus || filterChannel || minRating !== null || dateFrom || dateTo) && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-600 mb-2">Active Filters:</p>
                    <div className="flex flex-wrap gap-2">
                        {filterType && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                Type: {filterType}
                                <button
                                    onClick={() => setFilterType('')}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}
    
                        {filterStatus && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                Status: {filterStatus}
                                <button
                                    onClick={() => setFilterStatus('')}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}

                        {filterChannel && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                Channel: {filterChannel}
                                <button
                                    onClick={() => setFilterChannel('')}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}

                        {minRating !== null && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                Min Rating: {minRating}
                                <button
                                    onClick={() => setMinRating(null)}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}

                        {dateFrom && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                From: {new Date(dateFrom).toLocaleDateString()}
                                <button
                                    onClick={() => setDateFrom('')}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}

                        {dateTo && (
                            <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                To: {new Date(dateTo).toLocaleDateString()}
                                <button
                                    onClick={() => setDateTo('')}
                                    className="ml-2 text-gray-500 hover:text-gray-700"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}