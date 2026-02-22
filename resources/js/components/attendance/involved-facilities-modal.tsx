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
                {clusters.map((cluster: ReturnedClusterType, index: number) => (
                    <Card key={index}>
                        <CardContent>
                            <CardHeader className="mb-3 flex flex-row">
                                <Building />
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
                        <Button variant="outline">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
export default InvolvedFacilitiesModal;
