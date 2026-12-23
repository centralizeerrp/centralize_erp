import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

// True habang may Inertia na page visit na naglo-load (pagination, links, atbp.)
export function useInertiaLoading() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Huwag isama ang prefetch (nag-uumpisa ito kapag itinuro lang ang mouse sa link)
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
