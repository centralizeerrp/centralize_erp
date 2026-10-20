import React, { Dispatch, RefObject, SetStateAction } from 'react';
import ClusterFacilityListDropdown from './cluster-facility-list-dropdown';
import FacilityBadge from './facility-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Label } from '../ui/label';
import { Info } from 'lucide-react';
type ClusterFacilityWrapperProps = {
    handleCluster: (
        name: keyof ClusterType | 'addNew' | 'delete',
        value: any,
        index?: number,
    ) => void;
    index: number;
    selectedFacilityIds: Set<number>;
    facilitiesInUsed: Set<string>;

    isShown: boolean;
    dropdownRef: RefObject<HTMLDivElement | null>;
    triggerRef: RefObject<HTMLButtonElement | null>;
    facilitiesWrapperRef: RefObject<HTMLDivElement | null>;
    selectedCount: number;
    facilityList: FacilityType[];
    setShown: Dispatch<SetStateAction<boolean>>;
    municipalitySelected?: boolean;
};

const ClusterFacilityWrapper = ({
    isShown,
    dropdownRef,
    selectedCount,
    facilityList,
    setShown,
    selectedFacilityIds,
    facilitiesInUsed,
    handleCluster,
    triggerRef,
    index,

    facilitiesWrapperRef,
    municipalitySelected = true,
}: ClusterFacilityWrapperProps) => {
    return (
        <div
            ref={facilitiesWrapperRef}
            className="relative col-span-1 space-y-3 md:col-span-2"
        >
            <div className="flex items-center justify-between">
                <Label>
                    Facilities <span className="text-destructive">*</span>
                </Label>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            className="text-muted-foreground transition hover:text-foreground"
                        >
                            <Info size={16} />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="max-w-xs text-center text-xs">
                            Select a municipality first. Facilities with
                            registered participants are automatically disabled.
                        </p>
                    </TooltipContent>
                </Tooltip>
            </div>

            {!municipalitySelected && (
                <p className="text-xs text-muted-foreground">
                    Municipality is required before you can select facilities.
                </p>
            )}

            <FacilityBadge
                facilityList={facilityList}
                handleCluster={handleCluster}
                index={index}
                selectedFacilityIds={selectedFacilityIds}
                facilitiesInUsed={facilitiesInUsed}
            ></FacilityBadge>

            <ClusterFacilityListDropdown
                triggerRef={triggerRef}
                isShown={isShown && municipalitySelected}
                dropdownRef={dropdownRef}
                selectedCount={selectedCount}
                facilityList={facilityList}
                setShown={setShown}
                selectedFacilityIds={selectedFacilityIds}
                facilitiesInUsed={facilitiesInUsed}
                handleCluster={handleCluster}
                index={index}
                disabled={!municipalitySelected}
            ></ClusterFacilityListDropdown>
        </div>
    );
};

export default React.memo(ClusterFacilityWrapper);
