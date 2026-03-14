import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import {
    Activity,
    ActivityIcon,
    CalendarDays,
    Clock3,
    PlayCircle,
    Users,
} from 'lucide-react';
import { useMemo } from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: 'Dashboard',
    },
];

type DashboardProps = {
    countInfo: {
        totalEvent: number;
        upcomingEvent: number;
        ongoingEvent: number;
        totalParticipants: number;
    };
    recentActivities: {
        id: string;
        type: 'register' | 'update' | 'create';
        message: string;
        created_at: string;
        time: string;
    }[];
};

const MiniBadge = ({ children }: { children: React.ReactNode }) => (
    <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
        {children}
    </span>
);

const Dashboard = ({ countInfo, recentActivities }: DashboardProps) => {
    const countCard = useMemo(() => {
        return [
            {
                label: 'Total Events',
                value: countInfo.totalEvent,
                icon: CalendarDays,
                iconWrapClass:
                    'bg-gradient-to-r from-blue-500 to-sky-400 text-white',
            },
            {
                label: 'Upcoming Events',
                value: countInfo.upcomingEvent,
                icon: Clock3,
                iconWrapClass:
                    'bg-gradient-to-r from-emerald-500 to-green-400 text-white',
            },
            {
                label: 'Ongoing Events',
                value: countInfo.ongoingEvent,
                icon: PlayCircle,
                iconWrapClass:
                    'bg-gradient-to-r from-orange-500 to-amber-400 text-white',
            },
            {
                label: 'Total Participants',
                value: countInfo.totalParticipants,
                icon: Users,
                iconWrapClass:
                    'bg-gradient-to-r from-violet-600 to-purple-400 text-white',
            },
        ];
    }, [countInfo]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-6 md:p-12">
                <CardHeader className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <ActivityIcon className="h-6 w-6 text-primary" />
                            <Label className="text-2xl font-black md:text-3xl">
                                Dashboard
                            </Label>
                        </div>
                        <CardDescription>
                            Get a quick overview of events, participants, and
                            recent activity.
                        </CardDescription>
                    </div>
                    <MiniBadge>
                        {recentActivities.length} recent items
                    </MiniBadge>
                </CardHeader>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {countCard.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Card key={card.label} className="overflow-hidden">
                                <CardHeader className="border-b border-border bg-muted/20">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1">
                                            <CardTitle className="text-base">
                                                {card.label}
                                            </CardTitle>
                                            <CardDescription>
                                                Summary for{' '}
                                                {card.label.toLowerCase()}.
                                            </CardDescription>
                                        </div>

                                        <div
                                            className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${card.iconWrapClass}`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="p-5">
                                    <div className="text-3xl font-black tracking-tight text-foreground">
                                        {card.value}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card className="w-full">
                    <CardHeader className="border-b border-border bg-muted/20">
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Activity className="h-4 w-4 text-primary" />
                                    Recent Activities
                                </CardTitle>
                                <CardDescription>
                                    Track recently created, updated, and
                                    registered activity in the system.
                                </CardDescription>
                            </div>

                            <Badge variant="secondary">
                                {recentActivities.length} items
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="p-4 md:p-5">
                        {recentActivities.length > 0 ? (
                            <div className="space-y-3">
                                {recentActivities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="flex flex-col gap-3 rounded-xl border bg-background p-4 transition hover:bg-accent/30 md:flex-row md:items-center md:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-foreground">
                                                {activity.message}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {activity.created_at}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock3 className="h-4 w-4" />
                                            <span>{activity.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed p-8 text-center">
                                <p className="text-sm font-medium text-foreground">
                                    No recent activities yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    New event actions and participant activity
                                    will appear here.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
};

export default Dashboard;
