import { router } from '@inertiajs/react';

import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
} from '@/components/ui/pagination';
type TablePaginationType = {
    links: {
        url: string;
        active: boolean;
        label: string;
    }[];
};

export const TablePagination = ({ links }: TablePaginationType) => {
    return (
        <Pagination className="mt-5">
            <PaginationContent>
                {links.map(
                    (
                        link: {
                            url: string;
                            active: boolean;
                            label: string;
                        },
                        index: number,
                    ) => {
                        if (!link.url) {
                            return (
                                <PaginationItem key={index}>
                                    <span className="cursor-not-allowed px-3 py-2 opacity-50">
                                        {link.label.replace(
                                            /&laquo;|&raquo;/g,
                                            '',
                                        )}
                                    </span>
                                </PaginationItem>
                            );
                        }
                        return (
                            <PaginationItem
                                key={index}
                                className="cursor-pointer"
                                onClick={() => router.visit(link.url)}
                            >
                                <PaginationLink isActive={link.active}>
                                    {index}
                                </PaginationLink>
                            </PaginationItem>
                        );
                    },
                )}
            </PaginationContent>
        </Pagination>
    );
};
