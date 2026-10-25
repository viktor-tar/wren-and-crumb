import type { Metadata } from 'next';
import StaffPortal from '@/features/staff/StaffPortal';
import '@/styles/staff.css';

export const metadata: Metadata = {
  title: { absolute: 'Staff | Wren & Crumb' },
  description: 'Sign-in page for Wren & Crumb staff.',
  // a staff tool has no business in search results
  robots: { index: false, follow: false },
};

export default function StaffPage() {
  return (
    <main className="staff">
      <StaffPortal />
    </main>
  );
}
