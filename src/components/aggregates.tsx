'use client';

import { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import _ from 'lodash';
import { parseISO } from 'date-fns';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend,
    ChartOptions 
} from 'chart.js';


// Registering Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);


// Props for the Aggregates component
interface AggregatesProps {
    reviews: Array<{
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
    }>;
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


// Aggregates component for displaying average ratings
export default function Aggregates({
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
}: AggregatesProps) {

    // Filtering and sorting reviews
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

    // Calculate aggregates
    const aggregates = useMemo(() => {

        if (!filteredReviews.length) return { overallAvg: 0, categoryAvgs: {}, count: 0 };

        const overallAvg = _.meanBy(filteredReviews, 'overallRating');
        const categorySums: { [key: string]: { sum: number; count: number } } = {};

        filteredReviews.forEach(r => {
            Object.entries(r.categories).forEach(([cat, rat]) => {
                if (!categorySums[cat]) categorySums[cat] = { sum: 0, count: 0 };
                categorySums[cat].sum += rat;
                categorySums[cat].count += 1;
            });
        });

        const categoryAvgs = Object.fromEntries(
            Object.entries(categorySums).map(([cat, { sum, count }]) => [cat, sum / count])
        );

        return { overallAvg, categoryAvgs, count: filteredReviews.length };

    }, [filteredReviews]);

    // Chart data
    const chartData = {
        labels: Object.keys(aggregates.categoryAvgs),
        datasets: [
            {
                label: 'Average Rating',
                data: Object.values(aggregates.categoryAvgs),
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                borderColor: 'rgba(0, 0, 0, 1)',
                borderWidth: 1,
                borderRadius: 4,
                barPercentage: 0.6,
            },
        ],
    };

    // Chart options with proper typing
    const chartOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                max: 10,
                grid: {
                color: 'rgba(0, 0, 0, 0.08)',
                },
                ticks: {
                font: {
                    size: 12,
                },
                color: 'rgba(0, 0, 0, 0.7)',
                },
            },
            x: {
                grid: {
                display: false,
                },
                ticks: {
                    font: {
                        size: 12,
                    },
                    color: 'rgba(0, 0, 0, 0.7)',
                    callback: function(this: import('chart.js').Scale, value: number | string) {
                        // Shortening long labels for mobile
                        const label = typeof value === 'number' 
                        ? this.getLabelForValue(value) 
                        : String(value);
                        
                        if (typeof window !== 'undefined' && window.innerWidth < 768) {
                            return label.length > 10 ? label.substring(0, 8) + '...' : label;
                        }
                        return label;
                    }
                },
            },
        },
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                titleFont: {
                    size: 13,
                },
                bodyFont: {
                    size: 13,
                },
                padding: 10,
                cornerRadius: 6,
                displayColors: false,
                callbacks: {
                    label: function(context: import('chart.js').TooltipItem<'bar'>) {
                        return `${context.label}: ${context.parsed.y.toFixed(1)}`;
                    }
                }
            },
        },
    };

    // Calculating rating color based on value
    const getRatingColor = (rating: number) => {
        if (rating >= 8) return 'text-black';
        if (rating >= 6) return 'text-gray-700';

        return 'text-gray-500';
    };

    return (
        <section className="mb-6">
            <h2 className="text-xl md:text-2xl font-semibold text-black mb-4 md:mb-6">Performance Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                {/* Overall average rating card */}
                <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 shadow-sm border border-gray-200 hover:shadow transition-all duration-300">
                    <div className="flex items-center justify-between mb-3 md:mb-4">
                        <h3 className="text-base md:text-lg font-semibold text-black">Overall Rating</h3>
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <svg className="w-4 h-4 md:w-5 md:h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        </div>
                    </div>
                
                    <div className="flex items-end gap-2 md:gap-3">
                        <p className={`text-3xl md:text-5xl font-bold ${getRatingColor(aggregates.overallAvg)}`}>
                            {aggregates.overallAvg.toFixed(1)}
                        </p>
                        <div className="mb-1 md:mb-2">
                            <p className="text-xs md:text-sm text-gray-600 mb-1">out of 10</p>
                            <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <svg
                                        key={star}
                                        className={`w-3 h-3 md:w-4 md:h-4 ${aggregates.overallAvg >= star * 2 ? 'text-black' : 'text-gray-300'}`}
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                        </div>
                    </div>
                
                    <p className="text-xs md:text-sm text-gray-600 mt-3 md:mt-4">
                        Based on <span className="font-medium text-black">{aggregates.count}</span> reviews
                    </p>
                
                    {aggregates.count > 0 && (
                        <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-gray-200">
                            <div className="flex justify-between items-center text-xs md:text-sm">
                                <span className="text-gray-600">Rating Distribution</span>
                                <span className="text-black font-medium">Average</span>
                            </div>
                            <div className="mt-1 md:mt-2 space-y-1 md:space-y-2">
                                {[9, 8, 7, 6, 5].map((rating) => {
                                    const count = filteredReviews.filter(r => Math.floor(r.overallRating) === rating).length;
                                    const percentage = (count / aggregates.count) * 100;
                                    
                                    return (
                                        <div key={rating} className="flex items-center">
                                            <span className="w-4 md:w-6 text-xs md:text-sm text-gray-700">{rating}</span>
                                            <div className="flex-1 mx-2 h-1.5 md:h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div 
                                                className="h-full bg-black rounded-full" 
                                                style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                            <span className="w-6 md:w-10 text-right text-xs md:text-sm text-gray-700">{count}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Category averages chart */}
                <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 shadow-sm border border-gray-200 hover:shadow transition-all duration-300">
                    <div className="flex items-center justify-between mb-3 md:mb-4">
                        <h3 className="text-base md:text-lg font-semibold text-black">Category Ratings</h3>
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <svg className="w-4 h-4 md:w-5 md:h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                    </div>
                
                    {Object.keys(aggregates.categoryAvgs).length > 0 ? (
                        <div className="h-60 md:h-64 lg:h-72">
                            <Bar data={chartData} options={chartOptions} />
                        </div>
                    ) : (
                        <div className="h-60 md:h-64 lg:h-72 flex flex-col items-center justify-center text-gray-400">
                            <svg className="w-12 h-12 md:w-16 md:h-16 mb-2 md:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="text-xs md:text-sm text-gray-600">No category data available</p>
                        </div>
                    )}
                
                    {Object.keys(aggregates.categoryAvgs).length > 0 && (
                        <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-gray-200">
                            <p className="text-xs md:text-sm text-gray-600 mb-2">Top Categories</p>
                            <div className="grid grid-cols-2 gap-1 md:gap-2">
                                {Object.entries(aggregates.categoryAvgs)
                                    .sort((a, b) => b[1] - a[1])
                                    .slice(0, 4)
                                    .map(([category, rating], index) => (
                                        <div key={category} className="flex items-center justify-between p-1.5 md:p-2 bg-gray-50 rounded-md md:rounded-lg">
                                            <span className="text-xs md:text-sm font-medium text-gray-800 truncate">{category}</span>
                                            <span className={`text-xs md:text-sm font-bold ${getRatingColor(rating)}`}>
                                                {rating.toFixed(1)}
                                                <span className='hidden'>{index}</span>
                                            </span>
                                        </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}