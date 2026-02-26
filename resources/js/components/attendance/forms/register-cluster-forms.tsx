import type { InertiaFormProps } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { designations, gender, suffix } from '@/constants/constant';

type RegisterClusterFormsType = {
    clusters: ReturnedClusterType[] | undefined;
    participantForm: InertiaFormProps<ParticipantType>;

    onChangeVal: (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => void;
};
const RegisterClusterForms = ({
    clusters,
    participantForm,
    onChangeVal,
}: RegisterClusterFormsType) => {
    const [selectedCluster, setSelectedCluster] =
        useState<ReturnedClusterType>();

    useEffect(() => {
        if (!participantForm.data.cluster_id) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSelectedCluster(undefined);
            return;
        }

        // used in editing. Renders pre-selected facilites under specified cluster.
        setSelectedCluster(() => {
            const tmp = clusters?.find(
                (item) => item.id === Number(participantForm.data.cluster_id),
            );
            return tmp;
        });
    }, [participantForm.data.cluster_id, clusters]);
    return (
        <div className="min-max-h-[50vh] -mx-4 flex flex-col gap-5 overflow-y-auto px-4">
            <div className="mt-5 grid grid-cols-2 gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="first_name">
                        First Name <span className="text-red-500">*</span>
                    </Label>
                    <input
                        placeholder="Juan"
                        id="first_name"
                        value={participantForm.data.first_name || ''}
                        onChange={(e) => {
                            onChangeVal('first_name', e.target.value);
                        }}
                        name="first_name"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="surname">
                        Last Name
                        <span className="text-red-500">*</span>
                    </Label>
                    <input
                        placeholder="Dela Cruz"
                        value={participantForm.data.last_name || ''}
                        onChange={(e) =>
                            onChangeVal('last_name', e.target.value)
                        }
                        id="last_name"
                        name="last_name"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>

            <div className="grid grid-cols-5 gap-5">
                <div className="col-span-2 flex flex-col">
                    <Label htmlFor="middle_initial">
                        Middle Initial <span className="text-red-500">*</span>
                    </Label>
                    <input
                        type="text"
                        minLength={1}
                        placeholder="D"
                        maxLength={1}
                        value={participantForm.data.middle_initial || ''}
                        onChange={(e) =>
                            onChangeVal('middle_initial', e.target.value)
                        }
                        id="middle_initial"
                        name="middle_initial"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
                <div className="col-span-2 flex flex-col">
                    <Label htmlFor="suffix">Suffix</Label>
                    <select
                        id="suffix"
                        name="suffix"
                        value={participantForm.data.suffix || ''}
                        onChange={(e) => onChangeVal('suffix', e.target.value)}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Not Applicable</option>
                        {suffix.map((item, index) => (
                            <option key={index} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="age">Age</Label>
                    <input
                        type="number"
                        id="age"
                        name="age"
                        value={participantForm.data.age || ''}
                        onChange={(e) =>
                            onChangeVal('age', Number(e.target.value))
                        }
                        required
                        placeholder="21"
                        min={14}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="designation">
                        Designation <span className="text-red-500">*</span>
                    </Label>

                    <select
                        id="designation"
                        name="designation"
                        onChange={(e) =>
                            onChangeVal('designation', e.target.value)
                        }
                        required
                        value={participantForm.data.designation || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Select Designation</option>
                        {designations.map((item, index) => {
                            return (
                                <option key={index} value={item}>
                                    {item}
                                </option>
                            );
                        })}
                    </select>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="gender">Gender</Label>
                    <select
                        id="gender"
                        name="gender"
                        onChange={(e) => onChangeVal('gender', e.target.value)}
                        required
                        value={participantForm.data.gender || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Select Gender</option>
                        {gender.map((item, index) => (
                            <option key={index} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="flex flex-col">
                <Label htmlFor="cluster_id">
                    Cluster List <span className="text-red-500">*</span>
                </Label>
                <select
                    onChange={(e) => {
                        setSelectedCluster(() => {
                            const selectedCluster = clusters?.find(
                                (cluster) =>
                                    cluster.id === Number(e.target.value),
                            );
                            onChangeVal('cluster_id', e.target.value);
                            onChangeVal('facility_name', '');
                            return selectedCluster;
                        });
                    }}
                    id="cluster_id"
                    name="cluster_id"
                    value={participantForm.data.cluster_id || ''}
                    required
                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                >
                    <option value="">Select Facility</option>
                    {clusters?.map((cluster: ReturnedClusterType, index) => (
                        <option key={index} value={cluster.id}>
                            {cluster.cluster_name}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex flex-col">
                <Label htmlFor="facility_name">
                    Facilities <span className="text-red-500">*</span>
                </Label>

                <select
                    id="facility_name"
                    name="facility_name"
                    onChange={(e) =>
                        onChangeVal('facility_name', e.target.value)
                    }
                    value={participantForm.data.facility_name || ''}
                    required
                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                >
                    <option value="">Select Facility</option>
                    {selectedCluster?.facilities?.map(
                        (facility: FacilityType, index) => (
                            <option key={index} value={facility.facility_name}>
                                {facility.facility_name}
                            </option>
                        ),
                    )}
                </select>
            </div>
            <div className="flex flex-col">
                <Label htmlFor="email">Email</Label>
                <input
                    type="email"
                    placeholder="loremipsum@gmail.com"
                    id="email"
                    name="email"
                    onChange={(e) => onChangeVal('email', e.target.value)}
                    value={participantForm.data.email || ''}
                    required
                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                />
            </div>

            <div className="gap-5">
                <div className="col-span-2 flex flex-col">
                    <Label htmlFor="mobile_number">
                        Mobile Number
                        <span className="text-red-500">*</span>
                    </Label>
                    <input
                        pattern="^(09|9)[0-9]{9}$"
                        placeholder="09129873456"
                        id="mobile_number"
                        onChange={(e) =>
                            onChangeVal('mobile_number', e.target.value)
                        }
                        value={participantForm.data.mobile_number || ''}
                        name="mobile_number"
                        inputMode="numeric"
                        type="number"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>
        </div>
    );
};
export default RegisterClusterForms;
