// resources/js/Pages/Error.jsx
import React from 'react';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyTitle,
} from '@/components/ui/empty';
import Lottie from 'lottie-react';
import errorAnimation from '../../lottie/404Error.json';
export default function Error() {
    return (
        <Empty className="flex min-h-screen w-screen items-center justify-center">
            <Lottie
                animationData={errorAnimation}
                loop={true}
                className="h-auto w-[40%]"
            />
            <EmptyHeader>
                <EmptyDescription>
                    The page you&apos;re looking for doesn&apos;t exist.
                </EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}
