Flex Living Reviews Dashboard Documentation
Overview
The Flex Living Reviews Dashboard is a Next.js application that displays and manages property reviews from the Hostaway API (simulated with mock data). It provides a responsive, intuitive interface for property managers to view review aggregates, trends, common words, and individual reviews, with filtering, sorting, and approval capabilities.
Features

Sidebar Navigation: A fixed sidebar with a sticky header (title and search bar) for selecting properties, responsive with a toggleable menu on mobile.
Filters: Filter reviews by type, status, channel, minimum rating, and date range, with tooltips for guidance.
Aggregates: Displays overall average rating and category averages in a bar chart, with a loading state.
Trends: Shows rating trends over time in a line chart, with a loading state.
Common Words: Highlights frequent words in reviews, with tooltips showing word counts.
Reviews Table: Lists reviews with sorting, filtering, and approval toggles, including a confirmation dialog for approval changes.
Review Modal: Displays detailed review information, responsive for all screen sizes.
Accessibility: Includes ARIA attributes, keyboard navigation, and high-contrast visuals.

Project Structure

pages/dashboard.tsx: Main dashboard page orchestrating all components.
components/: Contains individual components:
Sidebar.tsx: Responsive sidebar with debounced search and fixed header.
Filters.tsx: Filter controls with tooltips and responsive grid layout.
Aggregates.tsx: Average ratings and category chart with loading state.
Trends.tsx: Rating trends chart with loading state.
CommonWords.tsx: Common words in reviews with tooltips.
ReviewsTable.tsx: Review list with approval confirmation dialog.
ReviewModal.tsx: Modal for detailed review view.


chartSetup.ts: Centralized Chart.js registration.
api/reviews/hostaway/route.ts: API route for fetching mock reviews.
data/mockReviews.ts: Mock review data simulating Hostaway API response.

Setup Instructions

Clone the Repository:git clone <repository-url>
cd <repository-folder>


Install Dependencies:npm install

Ensure dependencies include next, react, react-dom, react-chartjs-2, chart.js, lodash, and date-fns.
Project Structure:
Place component files in components/.
Place chartSetup.ts in the root directory.
Place mockReviews.ts in data/.
Place the API route in api/reviews/hostaway/.


Run the Application:npm run dev


Access the Dashboard:Open http://localhost:3000/dashboard in a browser.

UI/UX Enhancements

Responsive Design: Components use Tailwind's responsive utilities (sm:, md:, lg:) to adapt to all screen sizes. The sidebar collapses on mobile with a toggle button.
Intuitive Interactions:
Debounced search in the sidebar for performance.
Tooltips on filters and common words for user guidance.
Approval confirmation dialog to prevent accidental changes.
Smooth animations for sidebar toggle and modal transitions.


Visual Polish:
Consistent color scheme (blue-600 for accents, gray-50 for background).
Responsive typography and spacing.
Loading spinners for charts and initial data fetch.


Accessibility:
ARIA attributes on buttons, inputs, and modals.
Keyboard navigation (e.g., Enter to select properties, Esc to close modal/sidebar).
High-contrast visuals for readability.



Technical Details

Framework: Next.js with TypeScript for type safety.
Styling: Tailwind CSS for responsive, utility-first styling.
Charts: react-chartjs-2 with Chart.js for aggregates and trends, registered in chartSetup.ts.
Data: Mock reviews in mockReviews.ts, normalized in the API route to match the frontend's Review interface.
State Management: React useState and useCallback for performance, with localStorage for persisting approved review IDs.
Dependencies:
lodash for filtering and sorting.
date-fns for date manipulation.
react-chartjs-2 and chart.js for charts.



Future Improvements

Add server-side filtering/pagination for large datasets.
Implement error boundaries for charts and API calls.
Add export functionality for reviews (e.g., CSV download).
Enhance accessibility with screen reader testing and focus management.
Integrate real Hostaway API with secure API key handling.

Troubleshooting

Charts not rendering: Ensure chartSetup.ts is imported correctly and chart.js is installed.
Sidebar overlap on mobile: Verify the md: breakpoints and ml-72/ml-0 classes in dashboard.tsx.
Type errors: Check TypeScript interfaces in dashboard.tsx and ReviewsTable.tsx for consistency.
Search performance: The debounced search should handle large lists; adjust the debounce delay (300ms) if needed.
