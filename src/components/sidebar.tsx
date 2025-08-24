'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { ReviewInterface } from '@/types/interfaces/review';
import { storage } from '@/lib/storage';

// Props for the Sidebar component
interface SidebarProps {
    reviews: ReviewInterface[];
    selectedListing: string | null;
    setSelectedListing: (listing: string | null) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    refreshTrigger: number;
}

export default function Sidebar({ reviews, selectedListing, setSelectedListing, searchQuery, setSearchQuery, refreshTrigger }: SidebarProps) {
    // Initializing isOpen based on viewport size and update on resize
    const [isOpen, setIsOpen] = useState(typeof window !== 'undefined' && window.innerWidth >= 768);

    // Updating isOpen on window resize
    useEffect(() => {
        const handleResize = () => {
            setIsOpen(window.innerWidth >= 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Getting unique listings with their IDs and approved review counts
    const uniqueListings = useMemo(() => {
        const approvedIds = storage.getApprovedReviews();
        const listingMap = new Map();
        
        reviews.forEach(review => {
            if (!listingMap.has(review.listingName)) {
                listingMap.set(review.listingName, {
                    name: review.listingName,
                    id: review.id,
                    totalReviewCount: 1,
                    approvedReviewCount: approvedIds.has(review.id) ? 1 : 0
                });
            } else {
                    const listing = listingMap.get(review.listingName);
                    listing.totalReviewCount++;
                if (approvedIds.has(review.id)) {
                    listing.approvedReviewCount++;
                }
            }
        });
        
        const listings = Array.from(listingMap.values());
        if (!searchQuery) return listings;
        
        return listings.filter(listing =>
            listing.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reviews, searchQuery, refreshTrigger]);

    const sidebarVariants: Variants = {
        open: {
            x: 0,
            transition: { type: 'spring', stiffness: 300, damping: 30 },
        },
        closed: {
            x: '-100%',
            transition: { type: 'spring', stiffness: 300, damping: 30 },
        },
    };

    // Function to handle property detail navigation
    const handlePropertyDetail = (listingName: string, event: React.MouseEvent) => {
        event.stopPropagation();
        const listing = uniqueListings.find(l => l.name === listingName);
        if (listing) {
            window.open(
                `/properties/${listing.id}-${encodeURIComponent(listingName)}`,
                '_blank'
            );
        }
    };

    return (
        <>
            {/* Mobile toggle button */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle sidebar"
            >
                <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            {/* Sidebar */}
            <AnimatePresence>
                {(isOpen || typeof window === 'undefined' || window.innerWidth >= 768) && (
                    <motion.aside
                        className="fixed top-0 left-0 w-80 h-screen bg-white/95 backdrop-blur-md md:bg-white md:static md:translate-x-0 p-6 shadow-lg flex flex-col z-40 border-r border-gray-200"
                        variants={sidebarVariants}
                        initial={{ x: typeof window !== 'undefined' && window.innerWidth >= 768 ? 0 : '-100%' }}
                        animate={isOpen ? 'open' : 'closed'}
                        exit="closed"
                        style={{ position: 'fixed', height: '100vh' }}
                    >
                        <div className="flex-shrink-0 flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Properties</h2>
                                <p className="text-sm text-gray-500 mt-1">{uniqueListings.length} properties found</p>
                            </div>
                            <button
                                className="md:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close sidebar"
                            >
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Search */}
                        <div className="mb-6">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search properties..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full p-3 pl-10 pr-4 rounded-xl bg-gray-100/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-300 text-gray-900 placeholder-gray-500 text-sm transition-all duration-200"
                                />
                                    <svg
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </div>

                        {/* Scrollable content container */}
                        <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
                            <ul className="space-y-2">
                                <li
                                    className={`p-3 rounded-xl cursor-pointer transition-all duration-200 flex items-center justify-between ${
                                        !selectedListing 
                                        ? 'bg-gray-100 text-gray-900 border border-gray-300' 
                                        : 'text-gray-700 hover:bg-gray-50 border border-transparent'
                                    }`}
                                    onClick={() => {
                                        setSelectedListing(null);
                                    }}
                                >
                                    <span className="text-sm font-medium">All Properties</span>
                                    <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                                        {reviews.length} reviews
                                    </span>
                                </li>
                                
                                {uniqueListings.map(listing => (
                                    <li
                                        key={listing.name}
                                        className={`p-3 rounded-xl cursor-pointer transition-all duration-200 group ${
                                        selectedListing === listing.name 
                                            ? 'bg-gray-100 text-gray-900 border border-gray-300' 
                                            : 'text-gray-700 hover:bg-gray-50 border border-transparent'
                                        }`}
                                        onClick={() => {
                                        setSelectedListing(listing.name);
                                        }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium flex-1 truncate pr-2">
                                                {listing.name}
                                            </span>
                                        
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                                                    {listing.approvedReviewCount}/{listing.totalReviewCount} approved
                                                </span>
                                                
                                                <button
                                                    onClick={(e) => handlePropertyDetail(listing.name, e)}
                                                    className="opacity-60 group-hover:opacity-100 transition-opacity duration-200 p-1.5 rounded-lg hover:bg-gray-200"
                                                    title="View property details"
                                                >
                                                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Footer */}
                        <div className="pt-4 mt-4 border-t border-gray-200">
                            <p className="text-xs text-gray-500 text-center">
                                {reviews.length} total reviews across {uniqueListings.length} properties
                            </p>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Overlay for mobile */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}