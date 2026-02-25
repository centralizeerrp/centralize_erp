import { Head } from '@inertiajs/react';
import Missing from '@/components/missing';

import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: 'Dashboard',
    },
];

const Dashboard = ({eventCount, participantCount,facilityCount}:any) => {
     return (
        <AppLayout>
            <Head title="Dashboard" />

            <h1>Dashboard</h1>
               <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">

        {/* Page Title */}
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Dashboard Overview
        </h1>

        {/* Total Events Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center justify-between hover:shadow-xl transition duration-300">
          
          {/* Left Content */}
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wide">
              Total Events
            </p>
            <h2 className="text-4xl font-bold text-gray-900 mt-2">
              {eventCount}
            </h2>
            <p className="text-sm text-green-600 mt-2">
              with {participantCount} participants
            </p>
          </div>

          {/* Right Icon */}
          <div className="bg-blue-100 p-4 rounded-full">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10m-13 8h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

        </div>

            {/* Total Facilities Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center justify-between hover:shadow-xl transition duration-300">
          
          {/* Left Content */}
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wide">
              Total Participating Facilities
            </p>
            <h2 className="text-4xl font-bold text-gray-900 mt-2">
              {facilityCount}
            </h2>
            <p className="text-sm text-green-600 mt-2">
              with {participantCount} participants
            </p>
          </div>

          {/* Right Icon */}
          <div className="bg-blue-100 p-4 rounded-full">
          <svg
  className="w-8 h-8 text-green-600"
  fill="none"
  stroke="currentColor"
  strokeWidth="2"
  viewBox="0 0 24 24"
>
  {/* Building */}
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M3 21V7a2 2 0 012-2h4V3h6v2h4a2 2 0 012 2v14"
  />
  
  {/* Windows */}
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M7 10h2M7 14h2M15 10h2M15 14h2"
  />

  {/* Door */}
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M10 21v-4h4v4"
  />

  {/* Medical Cross */}
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M12 7v4m-2-2h4"
  />
</svg>
          </div>

        </div>

      </div>
    </div>
        </AppLayout>
    );

 }

 export default Dashboard;