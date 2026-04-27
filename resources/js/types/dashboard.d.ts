type coundCardType = {
    label: string;
    value: number;
    icon: ForwardRefExoticComponent<
        Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
    >;
    iconWrapClass: string;
};

type RecentActivitiesType = {
    id: string;
    type: 'register' | 'update' | 'create';
    message: string;
    created_at: string;
    time: string;
};

type DashboardProps = {
    countInfo: {
        totalEvent: number;
        upcomingEvent: number;
        ongoingEvent: number;
        totalParticipants: number;
    };
    recentActivities: RecentActivitiesType[];
    deployedFacilitators: {
        event_name: string;
        facilitators: string[];
    }[];
};
