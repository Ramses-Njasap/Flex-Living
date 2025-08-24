'use client';

import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import _ from 'lodash';
import { format, parseISO, startOfMonth } from 'date-fns';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ChartOptions
} from 'chart.js';

// Registering Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// Props for the Trends component
interface TrendsProps {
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

// Trends component for displaying rating trends over time
export default function Trends({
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
}: TrendsProps) {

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

    // Computing monthly average ratings
    const monthlyData = useMemo(() => {
        const grouped = _.groupBy(filteredReviews, r => format(startOfMonth(parseISO(r.date)), 'yyyy-MM'));
        const months = _.sortBy(Object.keys(grouped));
        const avgs = months.map(m => _.meanBy(grouped[m], 'overallRating'));
        
        // Formatting labels for display (e.g., "Jan 2023")
        const formattedLabels = months.map(month => {
        const [year, monthNum] = month.split('-');
        const date = new Date(parseInt(year), parseInt(monthNum) - 1);
        return format(date, 'MMM yyyy');
        });
        
        return { labels: formattedLabels, data: avgs, rawMonths: months };
    }, [filteredReviews]);

    // Calculate statistics for the summary cards
    const stats = useMemo(() => {
        if (monthlyData.data.length === 0) return null;
        
        const currentRating = monthlyData.data[monthlyData.data.length - 1];
        const previousRating = monthlyData.data.length > 1 ? monthlyData.data[monthlyData.data.length - 2] : null;
        const trend = previousRating !== null ? currentRating - previousRating : 0;
        const maxRating = Math.max(...monthlyData.data);
        const minRating = Math.min(...monthlyData.data);
        
        return {
            current: currentRating,
            trend,
            max: maxRating,
            min: minRating,
            average: _.mean(monthlyData.data),
            peakMonth: monthlyData.labels[monthlyData.data.indexOf(maxRating)],
        };
    }, [monthlyData]);

    // Chart data
    const chartData = {
        labels: monthlyData.labels,
        datasets: [
            {
                label: 'Average Rating',
                data: monthlyData.data,
                borderColor: 'rgba(0, 0, 0, 0.8)',
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: 'rgba(0, 0, 0, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
            },
        ],
    };

    // Chart options with proper typing
    const chartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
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
                padding: 12,
                cornerRadius: 6,
                displayColors: false,
                callbacks: {
                    label: function(context) {
                        return `Rating: ${context.parsed.y.toFixed(1)}`;
                    },
                    title: function(context) {
                        return context[0].label;
                    }
                }
            },
        },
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
                    stepSize: 2,
                },
                border: {
                    display: false,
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
                    maxRotation: 0,
                },
                border: {
                    display: false,
                },
            },
        },
        interaction: {
            intersect: false,
            mode: 'index',
        },
    };

    return (
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">Rating Trends</h3>
                    <p className="text-sm text-gray-500">Monthly average rating performance</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                </div>
            </div>

            {monthlyData.data.length === 0 ? (
                <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-gray-500">No data available for the selected filters</p>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Current</p>
                            <p className="text-2xl font-bold text-gray-900">{stats?.current.toFixed(1)}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Trend</p>
                            <p className={`text-2xl font-bold ${stats && stats.trend > 0 ? 'text-green-600' : stats && stats.trend < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                                {stats && stats.trend > 0 ? '+' : ''}{stats?.trend.toFixed(1)}
                            </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Average</p>
                            <p className="text-2xl font-bold text-gray-900">{stats?.average.toFixed(1)}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Range</p>
                            <p className="text-2xl font-bold text-gray-900">{stats?.min.toFixed(1)}-{stats?.max.toFixed(1)}</p>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="h-80">
                        <Line data={chartData} options={chartOptions} />
                    </div>

                    {/* Additional Insights */}
                    {stats && (
                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Insights</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-blue-50 p-4 rounded-xl">
                                    <div className="flex items-center mb-2">
                                        <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                        </svg>
                                        <span className="text-sm font-medium text-blue-800">Peak Performance</span>
                                    </div>
                                    <p className="text-sm text-blue-700">
                                        Highest rating of {stats.max.toFixed(1)} achieved in {stats.peakMonth}
                                    </p>
                                </div>
                                <div className="bg-amber-50 p-4 rounded-xl">
                                    <div className="flex items-center mb-2">
                                        <svg className="w-5 h-5 text-amber-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                                        </svg>
                                        <span className="text-sm font-medium text-amber-800">Growth Opportunity</span>
                                    </div>
                                    <p className="text-sm text-amber-700">
                                        {stats.trend >= 0 ? 'Maintaining positive trend' : 'Consider strategies to improve ratings'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}