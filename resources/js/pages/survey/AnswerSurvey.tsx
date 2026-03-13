/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import React, { useMemo, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'motion/react';
import { Star } from 'lucide-react';

type qType = {
    category: string;
    created_at: string;
    id: number;
    question_name: string;
    survey_question_options: any[];
    type: string;
    updated_at: string;
};

const AnswerSurvey = ({ questions, event, survey }: any) => {
    const surveyForm = useForm({
        answers: {} as Record<number, string | string[]>,
    });

    const imagePath = {
        'Strongly Disagree': '/images/Likert/Strongly Disagree.png',
        Disagree: '/images/Likert/Disagree.png',
        Neutral: '/images/Likert/Neutral.png',
        Agree: '/images/Likert/Agree.png',
        'Strongly Agree': '/images/Likert/Strongly Agree.png',
    };

    const categories = Object.entries(questions);
    const [step, setStep] = useState<number>(0);
    const [category, categoryQuestions] = categories[step] as [string, qType[]];

    const progress = ((step + 1) / categories.length) * 100;

    const submitSurvey = () => {
        const missing: number[] = [];

        Object.values(questions).forEach((question: any) => {
            question.forEach((q: qType) => {
                const answer = surveyForm.data.answers[q.id];

                if (
                    answer === undefined ||
                    answer === null ||
                    answer === '' ||
                    (Array.isArray(answer) && answer.length === 0)
                ) {
                    missing.push(q.id);
                }
            });
        });

        if (missing.length > 0) {
            toast.error(`${missing.length} question(s) are unanswered.`);
            return;
        }

        surveyForm.post(
            route('survey.create', {
                event: event,
                survey: survey,
            }),
            {
                onSuccess: () => {
                    toast.success('Form answered successfully!');
                },
            },
        );
    };

    const validateStep = () => {
        const missing: number[] = [];

        categoryQuestions.forEach((q: qType) => {
            const answer = surveyForm.data.answers[q.id];

            if (
                answer === undefined ||
                answer === null ||
                answer === '' ||
                (Array.isArray(answer) && answer.length === 0)
            ) {
                missing.push(q.id);
            }
        });

        if (missing.length > 0) {
            toast.error('Please answer all questions in this section.');
            return false;
        }

        return true;
    };

    const nextStep = () => {
        if (!validateStep()) return;
        setStep((prev) => prev + 1);
    };

    const prevStep = () => {
        setStep((prev) => prev - 1);
    };

    return (
        <div className="min-h-screen bg-background px-3 py-4 sm:px-4 md:px-6">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
                <Card>
                    <CardContent className="space-y-3 p-4 sm:p-6">
                        <div>
                            <Label className="text-lg font-semibold sm:text-xl">
                                POST EVALUATION FORM
                            </Label>
                            <CardDescription className="mt-1 text-sm leading-relaxed">
                                We value your feedback. Please take a few
                                minutes to share your experience with us to help
                                us improve future events.
                            </CardDescription>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between text-xs sm:text-sm">
                                <span>
                                    Section {step + 1} / {categories.length}
                                </span>
                                <span>{Math.round(progress)}%</span>
                            </div>

                            <div className="h-2 w-full rounded bg-gray-200">
                                <div
                                    className="h-2 rounded bg-blue-500 transition-all"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4 sm:p-6">
                        <Card className="mb-4">
                            <CardContent className="p-3 text-center text-lg font-extrabold sm:text-2xl">
                                {category}
                            </CardContent>
                        </Card>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={step}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-6"
                            >
                                {categoryQuestions.map(
                                    (question: qType, index: number) => (
                                        <div
                                            key={question.id}
                                            className="space-y-3 rounded-xl border p-3 sm:p-4"
                                        >
                                            <Label className="block text-sm leading-relaxed font-bold sm:text-base">
                                                {index + 1}.{' '}
                                                {question.question_name}
                                            </Label>

                                            {question.type === 'rating' && (
                                                <RadioGroup
                                                    value={String(
                                                        surveyForm.data.answers[
                                                            question.id
                                                        ] ?? '',
                                                    )}
                                                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
                                                    onValueChange={(value) =>
                                                        surveyForm.setData(
                                                            'answers',
                                                            {
                                                                ...surveyForm
                                                                    .data
                                                                    .answers,
                                                                [question.id]:
                                                                    value,
                                                            },
                                                        )
                                                    }
                                                >
                                                    {question.survey_question_options.map(
                                                        (option: any) => {
                                                            const id = `question_${question.id}_${option.id}`;

                                                            const selectedValue =
                                                                String(
                                                                    surveyForm
                                                                        .data
                                                                        .answers[
                                                                        question
                                                                            .id
                                                                    ] ?? '',
                                                                );

                                                            const optionValue =
                                                                String(
                                                                    option.id,
                                                                );

                                                            const isSelected =
                                                                selectedValue ===
                                                                optionValue;

                                                            const imgSrc =
                                                                imagePath[
                                                                    option.label as keyof typeof imagePath
                                                                ] ??
                                                                '/images/Likert/Neutral.png';

                                                            return (
                                                                <div
                                                                    key={
                                                                        option.id
                                                                    }
                                                                    className="flex"
                                                                >
                                                                    <RadioGroupItem
                                                                        id={id}
                                                                        value={String(
                                                                            option.id,
                                                                        )}
                                                                        className="sr-only"
                                                                    />

                                                                    <Label
                                                                        htmlFor={
                                                                            id
                                                                        }
                                                                        className={[
                                                                            'flex min-h-[120px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center transition',
                                                                            'hover:opacity-90',
                                                                            isSelected
                                                                                ? 'scale-[1.02] bg-primary/10 ring-2 ring-primary'
                                                                                : 'bg-transparent opacity-90 ring-1 ring-muted',
                                                                        ].join(
                                                                            ' ',
                                                                        )}
                                                                    >
                                                                        {!isNaN(
                                                                            Number(
                                                                                option.label,
                                                                            ),
                                                                        ) ? (
                                                                            <Star
                                                                                fill="yellow"
                                                                                size={
                                                                                    28
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <img
                                                                                src={
                                                                                    imgSrc
                                                                                }
                                                                                alt={
                                                                                    option.label
                                                                                }
                                                                                className="h-14 w-14 object-contain sm:h-16 sm:w-16"
                                                                            />
                                                                        )}

                                                                        <span
                                                                            className={[
                                                                                'text-xs leading-tight select-none sm:text-sm',
                                                                                isSelected
                                                                                    ? 'font-semibold text-primary'
                                                                                    : 'text-muted-foreground',
                                                                            ].join(
                                                                                ' ',
                                                                            )}
                                                                        >
                                                                            {
                                                                                option.label
                                                                            }
                                                                        </span>
                                                                    </Label>
                                                                </div>
                                                            );
                                                        },
                                                    )}
                                                </RadioGroup>
                                            )}

                                            {question.type === 'checkbox' && (
                                                <div className="flex flex-col gap-3">
                                                    {question.survey_question_options.map(
                                                        (option: any) => (
                                                            <div
                                                                key={option.id}
                                                                className="flex items-start gap-3 rounded-lg border p-3"
                                                            >
                                                                <Checkbox
                                                                    checked={(
                                                                        (surveyForm
                                                                            .data
                                                                            .answers[
                                                                            question
                                                                                .id
                                                                        ] as string[]) ||
                                                                        []
                                                                    ).includes(
                                                                        option.id,
                                                                    )}
                                                                    id={`question_${question.id}_${option.id}`}
                                                                    onCheckedChange={(
                                                                        checked,
                                                                    ) => {
                                                                        const existing =
                                                                            (surveyForm
                                                                                .data
                                                                                .answers[
                                                                                question
                                                                                    .id
                                                                            ] as string[]) ||
                                                                            [];

                                                                        if (
                                                                            checked
                                                                        ) {
                                                                            surveyForm.setData(
                                                                                'answers',
                                                                                {
                                                                                    ...surveyForm
                                                                                        .data
                                                                                        .answers,
                                                                                    [question.id]:
                                                                                        [
                                                                                            ...existing,
                                                                                            option.id,
                                                                                        ],
                                                                                },
                                                                            );
                                                                        } else {
                                                                            surveyForm.setData(
                                                                                'answers',
                                                                                {
                                                                                    ...surveyForm
                                                                                        .data
                                                                                        .answers,
                                                                                    [question.id]:
                                                                                        existing.filter(
                                                                                            (
                                                                                                v,
                                                                                            ) =>
                                                                                                v !==
                                                                                                option.id,
                                                                                        ),
                                                                                },
                                                                            );
                                                                        }
                                                                    }}
                                                                />

                                                                <Label
                                                                    htmlFor={`question_${question.id}_${option.id}`}
                                                                    className="text-sm leading-relaxed"
                                                                >
                                                                    {
                                                                        option.label
                                                                    }
                                                                </Label>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            )}

                                            {question.type === 'text' && (
                                                <Input
                                                    className="mt-2"
                                                    value={String(
                                                        surveyForm.data.answers[
                                                            question.id
                                                        ] ?? '',
                                                    )}
                                                    onChange={(e) =>
                                                        surveyForm.setData(
                                                            'answers',
                                                            {
                                                                ...surveyForm
                                                                    .data
                                                                    .answers,
                                                                [question.id]:
                                                                    e.target
                                                                        .value,
                                                            },
                                                        )
                                                    }
                                                    placeholder="Type your answer here"
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </CardContent>
                </Card>

                <div className="sticky bottom-0 z-10 rounded-xl border bg-background/95 p-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
                    <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                        <Button
                            disabled={step === 0}
                            type="button"
                            variant="outline"
                            onClick={prevStep}
                            className="w-full sm:w-auto"
                        >
                            Previous
                        </Button>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button
                                type="button"
                                disabled={step >= categories.length - 1}
                                onClick={nextStep}
                                className="w-full sm:w-auto"
                            >
                                Next
                            </Button>

                            {step === categories.length - 1 && (
                                <Button
                                    className="w-full sm:w-auto"
                                    onClick={submitSurvey}
                                >
                                    Submit
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnswerSurvey;
