import { create } from 'zustand';

type FacilityPaylod = {
    id: number;
    facility_name: string;
};

type FacilityStoreType = {
    oldFacility: number[];
    newFacility: FacilityPaylod[];
    setNewFacilityPayload: (payload: any) => void;
};

export const useFacilitiesStore = create<FacilityStoreType>()((set) => ({
    oldFacility: [],
    newFacility: [],
    setNewFacilityPayload: (payload) => set({ newFacility: payload }),
}));
