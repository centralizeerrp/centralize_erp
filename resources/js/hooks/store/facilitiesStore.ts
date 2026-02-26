import { create } from 'zustand';

type FacilityStoreType = {
    facilitiesInUsed: string[];
    setFacilitiesInUsed: (payload: string[]) => void;
};

export const useFacilitiesStore = create<FacilityStoreType>()((set) => ({
    facilitiesInUsed: [],
    setFacilitiesInUsed: (payload) => set({ facilitiesInUsed: payload }),
}));
