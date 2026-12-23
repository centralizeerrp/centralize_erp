import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function useInertiaLoading() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const offStart = router.on('start', (event) => {
            if (event.detail.visit.prefetch) return;
            setLoading(true);
        });
        const offFinish = router.on('finish', (event) => {
            if (event.detail.visit.prefetch) return;
            setLoading(false);
        });

        return () => {
            offStart();
            offFinish();
        };
    }, []);

    return loading;
}
