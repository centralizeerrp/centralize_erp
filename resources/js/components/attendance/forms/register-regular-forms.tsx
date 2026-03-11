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
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';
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

function computeAgeFromBirthday(birthdayISO?: string): number | '' {
    if (!birthdayISO) return '';
    // expects YYYY-MM-DD
    const parts = birthdayISO.split('-').map((p) => Number(p));
    if (parts.length !== 3) return '';

    const [y, m, d] = parts;
    if (!y || !m || !d) return '';

    const birthDate = new Date(y, m - 1, d);
    if (Number.isNaN(birthDate.getTime())) return '';

    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();

    // if birthday hasn't occurred yet this year, subtract 1
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
        age -= 1;
    }

    return age < 0 ? '' : age;
}

const MIN_REGISTRATION_AGE = 21;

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

    // Age is derived from birthday (source of truth)
    const derivedAge = useMemo(() => {
        return computeAgeFromBirthday(participantForm.data.birthday);
    }, [participantForm.data.birthday]);

    // Ensure `age` is always computed + included in the payload (no visible input)
    useEffect(() => {
        if (derivedAge === '') return;

        // only update if different to avoid extra renders
        if (Number(participantForm.data.age) !== derivedAge) {
            onChangeVal('age', derivedAge);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [derivedAge]);

    /**
     * Guard registration:
     * - Do NOT allow submit if computed age < 21
     * - Use existing toast system (you must connect showToastError to it)
     */
    const guardedSubmit = useCallback(
        (e: any) => {
            // If birthday missing/invalid, let your existing required validation handle it.
            if (derivedAge !== '' && derivedAge < MIN_REGISTRATION_AGE) {
                if (e?.preventDefault) e.preventDefault();
                if (e?.stopPropagation) e.stopPropagation();

            
                return;
            }

            return handleRegularSubmit(e);
        },
        [derivedAge, handleRegularSubmit],
    );

    return (
        <div
            className="no-scrollbar -mx-4 flex flex-col gap-3 overflow-y-auto px-4"
            onSubmitCapture={guardedSubmit}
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

                    <div className="mt-5 grid grid-cols-4 flex-col gap-5">
                        <div className="col-span-1">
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

                        <div className="col-span-1 flex flex-col">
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

                        {/* Birthday (source of truth for computed age) */}
                        <div className="col-span-2">
                            <Label htmlFor="birthday">
                                Birthday <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                onChange={(e) =>
                                    onChangeVal('birthday', e.target.value)
                                }
                                type="date"
                                id="birthday"
                                name="birthday"
                                required
                                value={participantForm.data.birthday || ''}
                                className="mt-2 rounded border px-2 py-2 shadow-2xs"
                            />
                            <p className="mt-1 text-xs text-muted-foreground">
                                {derivedAge === ''
                                    ? 'Age will be calculated automatically.'
                                    : `Calculated age: ${derivedAge}`}
                            </p>

                            {/* Optional: inline warning (does not replace toast) */}
                            {derivedAge !== '' &&
                                derivedAge < MIN_REGISTRATION_AGE && (
                                    <p className="mt-1 text-xs text-red-500">
                                        You must be {MIN_REGISTRATION_AGE} or
                                        older to register.
                                    </p>
                                )}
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