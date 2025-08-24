'use client';

import { useMemo } from 'react';
import _ from 'lodash';
import { parseISO } from 'date-fns';
import { ReviewInterface } from '@/types/interfaces/review';


// Props for the CommonWords component
interface CommonWordsProps {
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
}

// CommonWords component for displaying frequent words in reviews
export default function CommonWords({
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
}: CommonWordsProps) {

    // Filter and sort reviews
    const filteredReviews = useMemo(() => {
        let filtered = reviews.filter(r => !selectedListing || r.listingName === selectedListing);

        if (filterType) filtered = filtered.filter(r => r.type === filterType);

        if (filterStatus) filtered = filtered.filter(r => r.status === filterStatus);

        if (filterChannel) filtered = filtered.filter(r => (r.channel || 'Hostaway') === filterChannel);

        if (minRating !== null) filtered = filtered.filter(r => r.overallRating >= minRating);

        if (dateFrom) filtered = filtered.filter(r => parseISO(r.date) >= parseISO(dateFrom));

        if (dateTo) filtered = filtered.filter(r => parseISO(r.date) <= parseISO(dateTo));

        return _.orderBy(filtered, [sortBy], [sortOrder]);
    }, [reviews, selectedListing, filterType, filterStatus, filterChannel, minRating, dateFrom, dateTo, sortBy, sortOrder]);

    // Compute common words
    const commonWords = useMemo(() => {
        const stopWords = new Set([
            'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'to', 
            'in', 'on', 'at', 'for', 'with', 'by', 'of', 'this', 'that', 'it', 'as',
            'we', 'you', 'they', 'he', 'she', 'his', 'her', 'our', 'your', 'their',
            'my', 'me', 'us', 'them', 'i', 'be', 'been', 'being', 'have', 'has', 'had',
            'do', 'does', 'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might',
            'what', 'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how', 'if',
            'then', 'else', 'because', 'so', 'than', 'just', 'also', 'very', 'really', 'quite',
            'about', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
            'no', 'nor', 'not', 'only', 'own', 'same', 'too', 'very'
        ]);
        
        const words = filteredReviews.flatMap(r => 
            r.reviewText.toLowerCase()
                .split(/\W+/)
                .filter(w => w.length > 2 && !stopWords.has(w))
        );
        
        const counts = _.countBy(words);

        return _.sortBy(Object.entries(counts), ([, count]) => -count).slice(0, 15);

    }, [filteredReviews]);


    if (filteredReviews.length === 0) {
        return (
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">Word Insights</h3>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                </div>
                <div className="text-center py-8">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <p className="text-gray-500">No reviews available for the selected filters</p>
                </div>
            </section>
        );
    }

    const maxCount = commonWords.length > 0 ? Math.max(...commonWords.map(([, count]) => count)) : 0;

    return (
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">Word Insights</h3>
                    <p className="text-sm text-gray-500">
                        Most frequent words across {filteredReviews.length} reviews
                    </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
            </div>
        
            {commonWords.length === 0 ? (
                <div className="text-center py-8">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <p className="text-gray-500">No significant words found in reviews</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Word Cloud */}
                    <div className="flex flex-wrap justify-center gap-3">
                        {commonWords.map(([word, count]) => {
                            const percentage = (count / maxCount) * 100;
                            const fontSize = Math.max(14, Math.min(20, 10 + (percentage / 100) * 16));
                            
                            return (
                                <div
                                    key={word}
                                    className="inline-flex items-center justify-center px-4 py-2 bg-gray-50 rounded-xl transition-all duration-200 hover:bg-gray-100"
                                    style={{ 
                                        fontSize: `${fontSize}px`,
                                        fontWeight: percentage > 70 ? 600 : percentage > 40 ? 500 : 400,
                                        opacity: 0.7 + (percentage / 100) * 0.3,
                                        transform: `scale(${0.95 + (percentage / 100) * 0.1})`
                                    }}
                                >
                                    <span className="text-gray-900">{word}</span>
                                    <span className="ml-2 text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                
                    {/* Top Words Analysis */}
                    {commonWords.length >= 3 && (
                        <div className="border-t border-gray-100 pt-6">
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Words Analysis</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {commonWords.slice(0, 3).map(([word, count], index) => (
                                    <div key={word} className="bg-gray-50 p-4 rounded-xl">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                                                <span className="text-xs font-semibold text-gray-700">#{index + 1}</span>
                                            </div>
                                            <span className="text-sm text-gray-500">{count} occurrences</span>
                                        </div>
                                        <div className="text-lg font-semibold text-gray-900 mb-3">{word}</div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-gray-700 h-2 rounded-full transition-all duration-500" 
                                                style={{ width: `${(count / maxCount) * 100}%` }}
                                            ></div>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-2">
                                            {Math.round((count / maxCount) * 100)}% of maximum frequency
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                
                    {/* Word Distribution */}
                    <div className="border-t border-gray-100 pt-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">Word Distribution</h4>
                        <div className="space-y-3">
                            {commonWords.slice(0, 8).map(([word, count]) => (
                                <div key={word} className="flex items-center justify-between">
                                    <span className="text-sm text-gray-700 flex-1 truncate mr-4">{word}</span>
                                    <div className="w-24 bg-gray-100 rounded-full h-2">
                                        <div 
                                            className="bg-gray-600 h-2 rounded-full transition-all duration-500" 
                                            style={{ width: `${(count / maxCount) * 100}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-sm text-gray-500 w-8 text-right ml-2">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}