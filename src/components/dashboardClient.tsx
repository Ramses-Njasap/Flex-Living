'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/sidebar';
import Filters from '@/components/filters';
import Aggregates from '@/components/aggregates';
import Trends from '@/components/trends';
import CommonWords from '@/components/commonWords';
import ReviewsTable from '@/components/reviewsTable';
import ReviewModal from '@/components/reviewModal';
import { ReviewInterface } from '@/types/interfaces/review';
import { storage } from '@/lib/storage';
import LogoutButton from './logoutButton';


const DashboardClient = () => {

    const [reviews, setReviews] = useState<ReviewInterface[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedListing, setSelectedListing] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<string>('');
    const [filterStatus, setFilterStatus] = useState<string>('');
    const [filterChannel, setFilterChannel] = useState<string>('');
    const [minRating, setMinRating] = useState<number | null>(null);
    const [dateFrom, setDateFrom] = useState<string>('');
    const [dateTo, setDateTo] = useState<string>('');
    const [sortBy, setSortBy] = useState<'date' | 'rating'>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [approvedIds, setApprovedIds] = useState<Set<number>>(new Set());
    const [modalReview, setModalReview] = useState<ReviewInterface | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isSidebarOpen, setIsSidebarOpen] = useState(typeof window !== 'undefined' && window.innerWidth >= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsSidebarOpen(window.innerWidth >= 768);
        };

            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Load approved IDs from localStorage on component mount
    useEffect(() => {
        setApprovedIds(storage.getApprovedReviews());
    }, []);

    const fetchReviews = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const res = await fetch('/api/reviews/hostaway', {
                headers: { 'Cache-Control': 'no-cache' },
            });

            if (!res.ok) throw new Error('Failed to fetch reviews');
            const data = await res.json();

            if (!data.reviews) throw new Error('Invalid response format');
            setReviews(data.reviews);
        } catch (err) {
            setError('Error fetching reviews. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const refreshSidebar = useCallback(() => {
        setRefreshTrigger(prev => prev + 1);
    }, []);

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-4"></div>
                <p className="text-gray-600">Loading reviews...</p>
            </div>
        </div>
    );
  
    if (error) return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md">
                <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <button 
                    onClick={fetchReviews}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Try Again
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-gray-50 ml-3">
            <Sidebar
                reviews={reviews}
                selectedListing={selectedListing}
                setSelectedListing={setSelectedListing}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                refreshTrigger={refreshTrigger}
            />
        
            <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-72' : 'md:ml-0'}`}>
                <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
                    <div className="mb-6 md:mb-8">
                        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-2">Flex Living Reviews</h1>
                        <p className="text-gray-600">Monitor and analyze guest feedback across your properties</p>
                    </div>
                
                    <div className="space-y-5 md:space-y-6">
                        <Filters
                            reviews={reviews}
                            filterType={filterType}
                            setFilterType={setFilterType}
                            filterStatus={filterStatus}
                            setFilterStatus={setFilterStatus}
                            filterChannel={filterChannel}
                            setFilterChannel={setFilterChannel}
                            minRating={minRating}
                            setMinRating={setMinRating}
                            dateFrom={dateFrom}
                            setDateFrom={setDateFrom}
                            dateTo={dateTo}
                            setDateTo={setDateTo}
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            sortOrder={sortOrder}
                            setSortOrder={setSortOrder}
                        />
                        
                        <Aggregates
                            reviews={reviews}
                            selectedListing={selectedListing}
                            filterType={filterType}
                            filterStatus={filterStatus}
                            filterChannel={filterChannel}
                            minRating={minRating}
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                        />
                        
                        <Trends
                            reviews={reviews}
                            selectedListing={selectedListing}
                            filterType={filterType}
                            filterStatus={filterStatus}
                            filterChannel={filterChannel}
                            minRating={minRating}
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                        />
                        
                        <CommonWords
                            reviews={reviews}
                            selectedListing={selectedListing}
                            filterType={filterType}
                            filterStatus={filterStatus}
                            filterChannel={filterChannel}
                            minRating={minRating}
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                        />
                        
                        <ReviewsTable
                            reviews={reviews}
                            selectedListing={selectedListing}
                            filterType={filterType}
                            filterStatus={filterStatus}
                            filterChannel={filterChannel}
                            minRating={minRating}
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            approvedIds={approvedIds}
                            setApprovedIds={setApprovedIds}
                            setModalReview={setModalReview}
                            refreshSidebar={refreshSidebar}
                        />
                    </div>
                    
                    {modalReview && (
                        <ReviewModal review={modalReview} setModalReview={setModalReview} />
                    )}
                </div>
                <LogoutButton />
            </main>
        </div>
    );
}

export default DashboardClient;
