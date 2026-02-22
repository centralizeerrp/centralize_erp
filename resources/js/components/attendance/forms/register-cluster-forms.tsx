import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { designations, gender, suffix } from '@/constants/constant';

type RegisterClusterFormsType = {
    clusters: ReturnedClusterType[] | undefined;
};
const RegisterClusterForms = ({ clusters }: RegisterClusterFormsType) => {
    const [selectedCluster, setSelectedCluster] =
        useState<ReturnedClusterType>();
    return (
        <div className="min-max-h-[50vh] -mx-4 flex flex-col gap-5 overflow-y-auto px-4">
            <div className="mt-5 grid grid-cols-2 gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="name">
                        First Name <span className="text-red-500">*</span>
                    </Label>
                    <input
                        placeholder="Juan"
                        id="first_name"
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
                        id="last_name"
                        name="last_name"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>

            <div className="grid grid-cols-5 gap-5">
                <div className="col-span-2 flex flex-col">
                    <Label htmlFor="suffix">
                        Middle Initial <span className="text-red-500">*</span>
                    </Label>
                    <input
                        type="text"
                        minLength={1}
                        placeholder="D"
                        maxLength={1}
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
                        required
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
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Select Designation</option>
                        {designations.map((item, index) => (
                            <option key={index} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="gender">Gender</Label>
                    <select
                        id="gender"
                        name="gender"
                        required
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
                    onChange={(e) =>
                        setSelectedCluster(() => {
                            const selectedCluster = clusters?.find(
                                (cluster) =>
                                    cluster.id === Number(e.target.value),
                            );

                            return selectedCluster;
                        })
                    }
                    id="cluster_id"
                    name="cluster_id"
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
                    required
                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                >
                    <option value="">Select Designation</option>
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
                        name="mobile_number"
                        inputMode="numeric"
                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>
        </div>
    );
};
export default RegisterClusterForms;
