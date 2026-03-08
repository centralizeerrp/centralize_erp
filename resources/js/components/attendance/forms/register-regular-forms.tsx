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
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { Switch } from '@/components/ui/switch';

import { Field, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field';
import { Checkbox } from '@/components/ui/checkbox';
import TermsAndConditions from '@/components/reusable/terms-and-conditions';
import usePageHandler from '@/hooks/usePageHandler';

type RegisterClusterForms = {
    facility_name: string | undefined;
    event_type: EventTypeSelection;
    onChangeVal: (
        fieldName: keyof ParticipantType,
        value: string | number | boolean,
    ) => void;

    participantForm: InertiaFormProps<ParticipantType>;
};
const RegisterRegularForms = ({
    facility_name,
    event_type,
    participantForm,
    onChangeVal,
}: RegisterClusterForms) => {
    const {
        nextPage,
        prevPage,
        page,
        handleRegularSubmit,
        isFormRegularFormComplete,
    } = usePageHandler({
        event_type: event_type,
        participantForm: participantForm,
        facility_name: facility_name,
    });

    const [isTermsShown, toggleTerms] = useState<boolean>(false);
    return (
        <div
            className="no-scrollbar -mx-4 flex flex-col gap-3 overflow-y-auto px-4"
            onSubmitCapture={handleRegularSubmit}
        >
            {/* Page 1 */}
            {page + 1 === 1 && (
                <div>
                    <div className="mt-5 flex grid-cols-2 flex-col gap-5 md:grid">
                        <div className="flex flex-col">
                            <Label htmlFor="name">
                                First Name
                                <span className="text-red-500">*</span>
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

                    <div className="mt-5 flex grid-cols-5 flex-col gap-5 md:grid">
                        <div className="col-span-2 flex flex-col">
                            <Label htmlFor="truncate">
                                Middle Initial{' '}
                                <span className="text-red-500">*</span>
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
                                    onChangeVal(
                                        'middle_initial',
                                        e.target.value,
                                    )
                                }
                                value={
                                    participantForm.data.middle_initial || ''
                                }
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
                                <SelectTrigger className="mt-2 w-full truncate">
                                    <SelectValue placeholder="Select Suffix" />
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
                                onChange={(e) =>
                                    onChangeVal('age', e.target.value)
                                }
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
                </div>
            )}

            {/* page 2 */}
            {page + 1 === 2 && (
                <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-2 gap-5">
                        <div className="flex flex-col">
                            <Label htmlFor="designation">
                                Designation{' '}
                                <span className="text-red-500">*</span>
                            </Label>

                            <Select
                                name="designation"
                                value={participantForm.data.designation || ''}
                                onValueChange={(e) =>
                                    onChangeVal('designation', e)
                                }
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
                                    participantForm.data.facility_name ||
                                    facility_name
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
                            onChange={(e) =>
                                onChangeVal('email', e.target.value)
                            }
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

                    <FieldGroup className="flex flex-row">
                        <Switch
                            checked={!!participantForm.data.cpd || false}
                            onCheckedChange={(e) => onChangeVal('cpd', e)}
                        ></Switch>
                        <FieldLabel>CPD</FieldLabel>
                    </FieldGroup>

                    {participantForm.data.cpd && (
                        <FieldSet>
                            <FieldGroup className="flex flex-row">
                                <Field>
                                    <FieldLabel htmlFor="prc_license">
                                        PRC License
                                    </FieldLabel>
                                    <Input
                                        value={
                                            participantForm.data.prc_license ||
                                            ''
                                        }
                                        placeholder="123456"
                                        id="prc_license"
                                        name="prc_license"
                                        onChange={(e) =>
                                            onChangeVal(
                                                'prc_license',
                                                e.target.value,
                                            )
                                        }
                                    ></Input>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="prc_license">
                                        Expiry Date
                                    </FieldLabel>
                                    <Input
                                        value={
                                            participantForm.data.expiry_date ||
                                            ''
                                        }
                                        type="date"
                                        id="expiry_date"
                                        name="expiry_date"
                                        onChange={(e) =>
                                            onChangeVal(
                                                'expiry_date',
                                                e.target.value,
                                            )
                                        }
                                    ></Input>
                                </Field>
                            </FieldGroup>
                        </FieldSet>
                    )}
                    <div className="mt-5 flex gap-2">
                        <Checkbox id="terms" required />
                        <Label htmlFor="terms">
                            <button
                                type="button"
                                onClick={() => toggleTerms((prev) => !prev)}
                            >
                                Accept terms and conditions
                            </button>
                        </Label>
                    </div>
                </div>
            )}

            <div>
                <div className="flex flex-row gap-5">
                    <Button
                        className="w-full"
                        type="button"
                        disabled={page === 0}
                        onClick={prevPage}
                    >
                        <ArrowLeft />
                        Previous
                    </Button>

                    <Button
                        type="button"
                        className="w-full"
                        disabled={page !== 0}
                        onClick={nextPage}
                    >
                        Next
                        <ArrowRight />
                    </Button>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    disabled={!isFormRegularFormComplete}
                    className={`mt-2 w-full transition-all ${
                        isFormRegularFormComplete
                            ? 'opacity-100 ring-2 ring-primary/30'
                            : 'cursor-not-allowed opacity-50'
                    }`}
                >
                    <User />
                    Register
                </Button>
            </div>

            {isTermsShown && (
                <TermsAndConditions
                    isTermsShown={isTermsShown}
                    toggleTerms={toggleTerms}
                ></TermsAndConditions>
            )}
        </div>
    );
};
export default RegisterRegularForms;
