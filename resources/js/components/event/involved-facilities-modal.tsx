import { Building } from 'lucide-react';
import { type SetStateAction, type Dispatch } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader } from '../ui/card';

type InvolvedFacilitiesModal = {
    toggleFacilitiesIncludedModal: Dispatch<SetStateAction<boolean>>;
    clusters: ReturnedClusterType[];
    isFacilitiesIncludedModalShown: boolean;
};
const InvolvedFacilitiesModal = ({
    clusters,
    isFacilitiesIncludedModalShown,
    toggleFacilitiesIncludedModal,
}: InvolvedFacilitiesModal) => {
    return (
        <Dialog
            open={isFacilitiesIncludedModalShown}
            onOpenChange={toggleFacilitiesIncludedModal}
        >
            <DialogContent className="min-w-[50%]">
                <div className="flex flex-row items-center gap-5">
                    <Building />
                    <h1 className="text-2xl font-extrabold">
                        INVOLVED FACILITIES
                    </h1>
                </div>
                {clusters.map((cluster: ReturnedClusterType, index: number) => (
                    <Card key={index}>
                        <CardContent>
                            <CardHeader className="mb-3 flex flex-row">
                                <img
                                    src={cluster.logo!}
                                    className="h-16 w-16 shrink-0 rounded-2xl border border-border object-cover md:h-20 md:w-20"
                                ></img>
                                {cluster.cluster_name}
                            </CardHeader>
                            <CardDescription>
                                {cluster.facilities?.map(
                                    (facility: FacilityType, index: number) => (
                                        <p key={index} className="my-1">
                                            -{'  '}
                                            {facility.facility_name}
                                        </p>
                                    ),
                                )}
                            </CardDescription>
                        </CardContent>
                    </Card>
                ))}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="default">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
export default InvolvedFacilitiesModal;
