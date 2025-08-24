// app/dashboard/layout.tsx (Optional: for sidebar persistence, but for simplicity, included in page)

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Flex Living Reviews Dashboard',
};


export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <section>{children}</section>;
}