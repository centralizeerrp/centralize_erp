import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldGroup, FieldLabel } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import React, { useMemo, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';
import toast from 'react-hot-toast';

import { AnimatePresence, motion } from 'motion/react';
type qType = {
    category: string;
    created_at: string;
    id: number;
    question_name: string;
    survey_question_options: any[];
    type: string;
    updated_at: string;
};

const SpecificSiubmission = ({ questions, userAnswers, participant }: any) => {
    console.log(userAnswers);
    const answersByQuestion = useMemo(() => {
        const radioRecord: Record<number, number> = {};

        for (const a of userAnswers ?? []) {
            radioRecord[a.question_id] = a.question_option_id;
        }
        console.log(radioRecord);
        return radioRecord;
    }, [userAnswers]);

    const imagePath = {
        'Strongly Disagree': '/images/Likert/Strongly Disagree.png',
        Disagree: '/images/Likert/Disagree.png',
        Neutral: '/images/Likert/Neutral.png',

        Agree: '/images/Likert/Agree.png',
        'Strongly Agree': '/images/Likert/Strongly Agree.png',
    };

    let counter = 1;

    const categories = Object.entries(questions);

    const [step, setStep] = useState<number>(0);

    const [category, categoryQuestions] = categories[step] as [string, qType[]];

    const nextStep = () => {
        setStep((prev) => prev + 1);
    };

    const prevStep = () => {
        setStep((prev) => prev - 1);
    };

    return (
        <div className="flex flex-col items-center">
            <Card className="mt-5 w-[90%] md:w-[50%]">
                <CardContent>
                    <Label className="text-xl">POST EVALUATION FORM</Label>
                    <CardDescription className="mt-2 flex flex-col gap-2">
                        <Label>
                            Name: {participant.last_name},{' '}
                            {participant.first_name}{' '}
                            {participant.middle_initial}
                        </Label>
                        <Label>Email: {participant.email}</Label>
                    </CardDescription>
                </CardContent>
            </Card>

            <Card className="my-5 w-[90%] md:w-[50%]">
                <CardContent>
                    <Card className="mb-2 text-center text-2xl font-extrabold">
                        {category}
                    </Card>

                    <AnimatePresence mode="wait">
                        {categoryQuestions.map((question: any) => (
                            <motion.div
                                key={question.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <Label className="font-bold">
                                    {counter++}. {question.question_name}
                                </Label>

                                {question.type === 'rating' && (
                                    <RadioGroup
                                        className="my-5 flex flex-row justify-between gap-4"
                                        value={String(
                                            answersByQuestion[question.id],
                                        )}
                                    >
                                        {question.survey_question_options.map(
                                            (option: any) => {
                                                const id = `question_${question.id}_${option.id}`;

                                                const optionValue = String(
                                                    option.id,
                                                );

                                                const isSelected =
                                                    answersByQuestion[
                                                        question.id
                                                    ] === option.id;
                                                const imgSrc =
                                                    imagePath[
                                                        option.label as keyof typeof imagePath
                                                    ] ??
                                                    '/images/Likert/Neutral.png';

                                                return (
                                                    <div
                                                        key={option.id}
                                                        className="flex flex-col items-center gap-2"
                                                    >
                                                        <RadioGroupItem
                                                            id={id}
                                                            value={option.id}
                                                            className="sr-only"
                                                        />

                                                        <Label
                                                            htmlFor={id}
                                                            className={`flex cursor-pointer flex-col items-center ${isSelected ? 'scale-[1.03] bg-primary/10 ring-2 ring-primary' : 'bg-transparent opacity-80 ring-1 ring-muted'} rounded-2xl p-3 transition`}
                                                        >
                                                            <img
                                                                src={imgSrc}
                                                                alt={
                                                                    option.label
                                                                }
                                                                className="h-20 w-20 object-contain"
                                                            />
                                                            <span className="texgt-center text-xs select-none">
                                                                {
                                                                    option.label
                                                                }{' '}
                                                            </span>
                                                        </Label>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </RadioGroup>
                                )}

                                {question.type === 'checkbox' && (
                                    <div className="my-4 flex flex-col gap-3">
                                        {question.survey_question_options.map(
                                            (option: any) => (
                                                <div
                                                    key={option.id}
                                                    className="flex items-center gap-3"
                                                >
                                                    <Checkbox
                                                        disabled
                                                        id={`question_${question.id}_${option.id}`}
                                                    />

                                                    <Label
                                                        htmlFor={`question_${question.id}_${option.id}`}
                                                    >
                                                        {option.label}
                                                    </Label>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                {question.type === 'text' && (
                                    <Input className="my-3" disabled />
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </CardContent>
            </Card>

            <div className="flex flex-row gap-5">
                <Button
                    disabled={step === 0}
                    type="button"
                    onClick={() => prevStep()}
                >
                    Previous
                </Button>

                <Button
                    type="button"
                    disabled={step >= categories.length - 1}
                    onClick={() => nextStep()}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default SpecificSiubmission;
