import React from 'react';
import errorAnimation from '../../../lottie/404Error.json';
import Lottie from 'lottie-react';
import { Empty, EmptyDescription, EmptyHeader } from '@/components/ui/empty';

const Inactive = () => {
    return (
        <Empty className="flex min-h-screen w-screen items-center justify-center">
            <Lottie
                animationData={errorAnimation}
                loop={true}
                className="h-auto w-[40%]"
            />
            <EmptyHeader>
                <EmptyDescription>
                    This survey is currently closed.
                </EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
};

export default Inactive;
