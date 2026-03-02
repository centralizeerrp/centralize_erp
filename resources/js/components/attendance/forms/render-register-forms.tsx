import { type InertiaFormProps } from '@inertiajs/react';
import { type JSX } from 'react';
import RegisterClusterForms from './register-cluster-forms';
import RegisterRegularForms from './register-regular-forms';

export type RenderRegisterForms = {
    event_type: EventTypeSelection;
    facility_name?: string;
    clusters?: ReturnedClusterType[];

    onChangeVal: (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => void;
    participantForm: InertiaFormProps<ParticipantType>;
};

const RenderRegisterForms = ({
    event_type,
    clusters,
    facility_name,
    onChangeVal,
    participantForm,
}: RenderRegisterForms) => {
    const tmp: { [key: string]: string } = {
        Cluster: 'Cluster',
        Meeting: 'Regular',
        Workshop: 'Regular',
        Training: 'Regular',
    } as const;

    const newEventType = tmp[event_type];

    // Render
    const registerForms: { [key: keyof typeof tmp]: JSX.Element } = {
        Cluster: (
            <RegisterClusterForms
                clusters={clusters}
                participantForm={participantForm}
                onChangeVal={onChangeVal}
            ></RegisterClusterForms>
        ),
        Regular: (
            <RegisterRegularForms
                event_type={event_type}
                facility_name={facility_name}
                onChangeVal={onChangeVal}
                participantForm={participantForm}
            ></RegisterRegularForms>
        ),
    };

    return registerForms[newEventType];
};

export default RenderRegisterForms;
