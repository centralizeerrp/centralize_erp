import { type InertiaFormProps } from '@inertiajs/react';
import { Label } from '@/components/ui/label';
import { designations, gender, suffix } from '@/constants/constant';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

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
                    <Input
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
                    <Input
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
                    <Input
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

                    <Select
                        name="suffix"
                        value={participantForm.data.suffix || ''}
                        onValueChange={(e) => onChangeVal('suffix', e)}
                    >
                        <SelectTrigger className="mt-2 w-full">
                            <SelectValue placeholder="Select Designation" />
                        </SelectTrigger>
                        <SelectContent>
                            {suffix.map((item, index) => (
                                <SelectItem key={index} value={item}>
                                    {item}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="age">Age</Label>
                    <Input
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

                    <Select
                        name="gender"
                        value={participantForm.data.designation || ''}
                        onValueChange={(e) => onChangeVal('designation', e)}
                    >
                        <SelectTrigger className="mt-2 w-full truncate">
                            <SelectValue placeholder="Select Designation" />
                        </SelectTrigger>
                        <SelectContent>
                            {designations.map((item, index) => (
                                <SelectItem key={index} value={item}>
                                    {item}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="gender">Gender</Label>

                    <Select
                        name="gender"
                        value={participantForm.data.gender || ''}
                        onValueChange={(e) => onChangeVal('gender', e)}
                    >
                        <SelectTrigger className="mt-2 w-full">
                            <SelectValue placeholder="Select Gender" />
                        </SelectTrigger>
                        <SelectContent>
                            {gender.map((item, index) => (
                                <SelectItem key={index} value={item}>
                                    {item}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Facility only exist on training. Will skip this if event type is meeting or worskshop */}
            {event_type === 'Training' ? (
                <div className="flex flex-col">
                    <Label htmlFor="gender">
                        Facility{' '}
                        <span className="font-bold text-red-500">
                            (Event under {event_type}. Cannot be edited)
                        </span>
                    </Label>
                    <Input
                        type="text"
                        readOnly
                        name="facility_name"
                        className="mt-2 cursor-not-allowed rounded border px-2 py-2 shadow-2xs"
                        value={
                            participantForm.data.facility_name || facility_name
                        }
                        id="facility_name"
                    ></Input>
                </div>
            ) : (
                <></>
            )}
            <div className="flex flex-col">
                <Label htmlFor="email">Email</Label>
                <Input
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

            <div className="col-span-2 flex flex-col">
                <Label htmlFor="mobile_number">
                    Mobile Number
                    <span className="text-red-500">*</span>
                </Label>
                <Input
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
    );
};
export default RegisterRegularForms;
