import type { UrlMethodPair } from '@inertiajs/core';
import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Folder,
    LayoutDashboard,
    Users,
    ListCheck,
    Calendar,
    ShieldCheck,
    QrCode,Hospital,
    type LucideIcon,
} from 'lucide-react';

import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarFooter } from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

const navigationItem: {
    name: string;
    icon: LucideIcon;
    url?: string | UrlMethodPair | undefined;
}[] = [
    {
        name: 'Dashboard',
        icon: LayoutDashboard,
        url: '/dashboard',
    },
    {
        name: 'Users',
        icon: Users,
        url: '/users',
    },
    {
        name: 'Attendance',
        icon: ListCheck,
        url: '/attendance',
    },
    {
        name: 'Events',
        icon: Calendar,
        url: '/events',
    },
     {
        name: 'Facilities',
        icon: Hospital,
        url: '/facilities-management',
    },
    {
        name: 'Certificates',
        icon: ShieldCheck,
        url: '/certificates',
    },
    {
        name: 'QR Scanner',
        icon: QrCode,
        url: '/qr-scanner',
    },
];

export function AppSidebar() {
    return (
        <Sidebar variant="inset">
            <div className="flex h-[10%] items-center justify-center">
                <img src="/images/wahIcon.png" className="h-auto w-14"></img>
                <h1 className="my-auto text-center text-3xl font-extrabold text-purple-800">
                    WAHEMS
                </h1>
            </div>

            <div className="h-[90%]">
                {navigationItem.map((item) => (
                    <Link
                        href={item.url}
                        method="get"
                        as="button"
                        className="transition-bg my-3 flex w-full cursor-pointer flex-row gap-12 rounded px-7 py-2 duration-200 hover:bg-[#edecec]"
                    >
                        {item.icon && (
                            <item.icon className="my-auto h-5 w-5"></item.icon>
                        )}
                        {item.name}
                    </Link>
                ))}
            </div>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
