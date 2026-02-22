import { type InertiaFormProps } from '@inertiajs/react';
import { Label } from '@/components/ui/label';
import { designations, gender, suffix } from '@/constants/constant';

type RegisterClusterForms = {
    facility_name: string | undefined;
    event_type: EventTypeSelection;
    onChangeVal: (
        fieldName: keyof ParticipantType,
        value: string | number,
    ) => void;

    participantForm: InertiaFormProps<ParticipantType>;
};
const RegisterRegularForms = ({
    facility_name,
    event_type,
    participantForm,
    onChangeVal,
}: RegisterClusterForms) => {
    return (
        <div className="no-scrollbar -mx-4 flex flex-col gap-5 overflow-y-auto px-4">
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
                        onChange={(e) =>
                            onChangeVal('first_name', e.target.value)
                        }
                        value={participantForm.data.first_name || ''}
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
                        onChange={(e) =>
                            onChangeVal('last_name', e.target.value)
                        }
                        value={participantForm.data.last_name || ''}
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
                        onChange={(e) =>
                            onChangeVal('middle_initial', e.target.value)
                        }
                        value={participantForm.data.middle_initial || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
                <div className="col-span-2 flex flex-col">
                    <Label htmlFor="suffix">Suffix</Label>
                    <select
                        id="suffix"
                        name="suffix"
                        required
                        onChange={(e) => onChangeVal('suffix', e.target.value)}
                        value={participantForm.data.suffix || ''}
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
                        onChange={(e) => onChangeVal('age', e.target.value)}
                        type="number"
                        id="age"
                        name="age"
                        required
                        placeholder="21"
                        min={14}
                        value={participantForm.data.age || ''}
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
                        onChange={(e) =>
                            onChangeVal('designation', e.target.value)
                        }
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    >
                        <option value="">Select Designation</option>
                        {designations.map((item, index) => {
                            if (participantForm.data.designation === item) {
                                <option key={index} selected value={item}>
                                    {item}
                                </option>;
                                return;
                            }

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
                        required
                        onChange={(e) =>
                            onChangeVal('mobile_number', e.target.value)
                        }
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

            {event_type === 'Training' ? (
                <div className="flex flex-col">
                    <Label htmlFor="gender">
                        Facility
                        <span className="font-bold text-red-500">
                            (Event under {event_type}. Cannot be edited)
                        </span>
                    </Label>
                    <input
                        type="text"
                        readOnly
                        name="facility_name"
                        className="mt-2 cursor-not-allowed rounded border px-2 py-2 shadow-2xs"
                        value={facility_name}
                        id="facility_name"
                    ></input>
                </div>
            ) : (
                <></>
            )}
            <div className="flex flex-col">
                <Label htmlFor="email">Email</Label>
                <input
                    onChange={(e) => onChangeVal('email', e.target.value)}
                    type="email"
                    placeholder="loremipsum@gmail.com"
                    value={participantForm.data.email || ''}
                    id="email"
                    name="email"
                    required
                    className="mt-2 rounded border px-2 py-2 shadow-2xs"
                />
            </div>
            <div className="grid grid-cols-3 gap-5">
                <div className="flex flex-col">
                    <Label htmlFor="middle_initial">
                        SuffixNumber <span className="text-red-500">*</span>
                    </Label>
                    <input
                        type="text"
                        minLength={1}
                        maxLength={1}
                        // id="middle_initial"
                        // name="middle_initial"

                        required
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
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
                        onChange={(e) =>
                            onChangeVal('mobile_number', e.target.value)
                        }
                        inputMode="numeric"
                        required
                        value={participantForm.data.mobile_number || ''}
                        className="mt-2 rounded border px-2 py-2 shadow-2xs"
                    />
                </div>
            </div>
        </div>
    );
};
export default RegisterRegularForms;
