import { InertiaFormProps } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';

type usePageHandlerType = {
    participantForm: InertiaFormProps<ParticipantType>;
    event_type: EventTypeSelection;
    facility_name: string | undefined;
};
const usePageHandler = ({
    participantForm,
    event_type,
    facility_name,
}: usePageHandlerType) => {
    const [page, setPage] = useState<number>(0);

    // GLOBAL
    const pageOneFields = {
        first_name: participantForm.data.first_name,
        last_name: participantForm.data.last_name,
        middle_initial: participantForm.data.middle_initial,
        birthday: participantForm.data.birthday,
    };
    // Checks if there are empty fields
    const isValid = (value: string | number | undefined | null) => {
        return !(
            value === undefined ||
            value === null ||
            value === '' ||
            value === 0
        );
    };
    const pageOneMissing = Object.entries(pageOneFields)
        .filter(([_, values]) => !isValid(values))
        .map((item) => item);
    const isPageOneValid = pageOneMissing.length === 0;

    const nextPage = () => {
        // Check if first page is valid
        if (!isPageOneValid) {
            console.log(pageOneMissing);
            toast.error(
                `(${pageOneMissing.length})  required field/s are empty!`,
                {
                    position: 'top-center',
                },
            );
            return;
        }
        setPage((prev) => prev + 1);
    };

    const prevPage = () => {
        setPage((prev) => prev - 1);
    };

    // CLUSTER SPECIFICS
    const pageTwoClusterFields = {
        designation: participantForm.data.designation,
        cluster_id: participantForm.data.cluster_id,
        facility_name: participantForm.data.facility_name,
    };

    const pageTwoClusterMissing = Object.entries(pageTwoClusterFields)
        .filter(([_, values]) => !isValid(values))
        .map((item) => item);
    const isPageTwoClusterValid = pageTwoClusterMissing.length === 0;
    const isFormClusterFormComplete = isPageOneValid && isPageTwoClusterValid;

    const handleClusterSubmit = (e: any) => {
        if (!isFormClusterFormComplete) {
            e.preventDefault();
            toast.error(
                `(${pageTwoClusterMissing.length}) required field/s are empty!`,
                {
                    position: 'top-center',
                },
            );
        }
    };

    // REGULAR FORMS SPECIFICS
    const pageTwoRegularFields = {
        designation: participantForm.data.designation,
        gender: participantForm.data.gender,
        email: participantForm.data.email,
        mobile_number: participantForm.data.mobile_number,
        ...(event_type === 'Training'
            ? {
                  facility_name:
                      participantForm.data.facility_name || facility_name,
              }
            : {}),
    };
    const pageTwoRegularMissing = Object.entries(pageTwoRegularFields)
        .filter(([_, values]) => !isValid(values))
        .map((item) => item);
    const isPageTwoRegularValid = pageTwoRegularMissing.length === 0;
    const isFormRegularFormComplete = isPageOneValid && isPageTwoRegularValid;

    const handleRegularSubmit = (e: any) => {
        if (!isFormRegularFormComplete) {
            e.preventDefault();
            toast.error(
                `(${pageTwoRegularMissing.length})  required field/s are empty!`,
                {
                    position: 'top-center',
                },
            );
        }
    };
    return {
        pageOneMissing,
        nextPage,
        prevPage,
        handleRegularSubmit,
        handleClusterSubmit,
        isFormRegularFormComplete,
        isFormClusterFormComplete,
        page,
    };
};

export default usePageHandler;
