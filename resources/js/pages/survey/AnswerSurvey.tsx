import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldGroup, FieldLabel } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import React, { useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';
import toast from 'react-hot-toast';
import { sub } from 'date-fns';
import imgasd from '../../../../public/images/Likert/Strongly Disagree.png';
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
    console.log(questions);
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
    const submitSurvey = () => {
        const missing: number[] = [];

        console.log(typeof surveyForm.data);

        // since questions is structured as [key: value[]], use Object.values to get the values[] and ignore the key
        Object.values(questions).forEach((question: any, index: number) => {
            question.forEach((q: qType) => {
                if (!surveyForm.data.answers[q.id]) {
                    missing.push(q.id);
                }
            });
        });

        if (missing.length > 0) {
            toast.error(`${missing.length} question(s) are unanswered.`);
            console.log(missing);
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

    let counter = 1;

    const categories = Object.entries(questions);

    const [step, setStep] = useState<number>(0);

    const [category, categoryQuestions] = categories[step] as [string, qType[]];

    const validateStep = () => {
        const missing: number[] = [];

        console.log(typeof surveyForm.data);

        // since questions is structured as [key: value[]], use Object.values to get the values[] and ignore the key

        categoryQuestions.forEach((q: qType) => {
            if (!surveyForm.data.answers[q.id]) {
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
    const progress = ((step + 1) / categories.length) * 100;

    return (
        <div className="flex h-screen flex-col items-center">
            <Card className="mt-5 w-[90%] md:w-[50%]">
                <CardContent>
                    <Label className="text-xl">POST EVALUATION FORM</Label>
                    <CardDescription>
                        We value your feedback. Please take a few minutes to
                        share your experience with us to help us improve future
                        events.
                    </CardDescription>
                    <div className="mt-2">
                        <div className="mb-2 flex justify-between text-sm">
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
                                        value={String(
                                            surveyForm.data.answers[
                                                question.id
                                            ] ?? '',
                                        )}
                                        className="my-5 flex flex-row justify-between gap-4"
                                        onValueChange={(value) =>
                                            surveyForm.setData('answers', {
                                                ...surveyForm.data.answers,
                                                [question.id]: value, // value is string
                                            })
                                        }
                                    >
                                        {question.survey_question_options.map(
                                            (option: any) => {
                                                const id = `question_${question.id}_${option.id}`;

                                                const selectedValue = String(
                                                    surveyForm.data.answers[
                                                        question.id
                                                    ] ?? '',
                                                );
                                                const optionValue = String(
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
                                                            className={[
                                                                'flex cursor-pointer flex-col items-center rounded-2xl p-3 transition',
                                                                'hover:opacity-90',
                                                                isSelected
                                                                    ? 'scale-[1.03] bg-primary/10 ring-2 ring-primary'
                                                                    : 'bg-transparent opacity-80 ring-1 ring-muted',
                                                            ].join(' ')}
                                                        >
                                                            {!isNaN(
                                                                Number(
                                                                    option.label,
                                                                ),
                                                            ) ? (
                                                                <Star
                                                                    fill="yellow"
                                                                    size={30}
                                                                ></Star>
                                                            ) : (
                                                                <img
                                                                    src={imgSrc}
                                                                    alt={
                                                                        option.label
                                                                    }
                                                                    className="h-20 w-20 object-contain"
                                                                />
                                                            )}
                                                            <span
                                                                className={[
                                                                    'texgt-center text-xs select-none',
                                                                    isSelected
                                                                        ? 'font-semibold text-primary'
                                                                        : 'text-muted-foreground',
                                                                ].join(' ')}
                                                            >
                                                                {option.label}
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
                                                        checked={(
                                                            (surveyForm.data
                                                                .answers[
                                                                question.id
                                                            ] as string[]) || []
                                                        ).includes(option.id)}
                                                        id={`question_${question.id}_${option.id}`}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) => {
                                                            const existing =
                                                                (surveyForm.data
                                                                    .answers[
                                                                    question.id
                                                                ] as string[]) ||
                                                                [];

                                                            if (checked) {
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
                                                    >
                                                        {option.label}
                                                    </Label>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                {question.type === 'text' && (
                                    <Input
                                        className="my-3"
                                        onChange={(e) =>
                                            surveyForm.setData('answers', {
                                                ...surveyForm.data.answers,
                                                [question.id]: e.target.value,
                                            })
                                        }
                                    />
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

                {step === categories.length - 1 && (
                    <Button
                        className="w-contain"
                        onClick={() => submitSurvey()}
                    >
                        SUBMIT
                    </Button>
                )}
            </div>
        </div>
    );
};

export default AnswerSurvey;
//    <div className="flex h-screen flex-col items-center">
//             <Card className="mt-5 w-[50%]">
//                 <CardContent>
//                     <Label className="text-xl">POST EVALUATION FORM</Label>
//                     <CardDescription>
//                         We value your feedback. Please take a few minutes to
//                         share your experience with us to help us improve future
//                         events.
//                     </CardDescription>
//                 </CardContent>
//             </Card>

//             {Object.entries(questions).map(
//                 // Category is the KEY while categoryQuestions are the array itself
//                 ([category, categoryQuestions]: any, index) => (
//                     <Card key={categoryQuestions.id} className="my-5 w-[50%]">
//                         <CardContent>
//                             <Card>
//                                 <Label className="mx-auto text-xl font-bold">
//                                     {category}
//                                 </Label>
//                             </Card>

//                             <div className="mt-2">
//                                 {categoryQuestions.map((question: any) => (
//                                     <div key={question.id}>
//                                         <Label className="font-bold">
//                                             {counter++}.{' '}
//                                             {question.question_name}
//                                         </Label>

//                                         {question.type === 'rating' && (
//                                             <RadioGroup
//                                                 className="my-5 w-fit"
//                                                 onValueChange={(value) =>
//                                                     surveyForm.setData(
//                                                         'answers',
//                                                         {
//                                                             ...surveyForm.data
//                                                                 .answers,
//                                                             [question.id]:
//                                                                 value,
//                                                         },
//                                                     )
//                                                 }
//                                             >
//                                                 {question.survey_question_options.map(
//                                                     (option: any) => (
//                                                         <div
//                                                             key={option.id}
//                                                             className="flex items-center gap-3"
//                                                         >
//                                                             <RadioGroupItem
//                                                                 value={
//                                                                     option.id
//                                                                 }
//                                                                 id={`question_${question.id}_${option.id}`}
//                                                             />
//                                                             <Label
//                                                                 htmlFor={`question_${question.id}_${option.id}`}
//                                                             >
//                                                                 {option.label}
//                                                             </Label>
//                                                         </div>
//                                                     ),
//                                                 )}
//                                             </RadioGroup>
//                                         )}

//                                         {question.type === 'checkbox' && (
//                                             <div className="my-4 flex flex-col gap-3">
//                                                 {question.survey_question_options.map(
//                                                     (option: any) => (
//                                                         <div
//                                                             key={option.id}
//                                                             className="flex items-center gap-3"
//                                                         >
//                                                             <Checkbox
//                                                                 id={`question_${question.id}_${option.id}`}
//                                                                 onCheckedChange={(
//                                                                     checked,
//                                                                 ) => {
//                                                                     const existing =
//                                                                         (surveyForm
//                                                                             .data
//                                                                             .answers[
//                                                                             question
//                                                                                 .id
//                                                                         ] as string[]) ||
//                                                                         [];

//                                                                     if (
//                                                                         checked
//                                                                     ) {
//                                                                         surveyForm.setData(
//                                                                             'answers',
//                                                                             {
//                                                                                 ...surveyForm
//                                                                                     .data
//                                                                                     .answers,
//                                                                                 [question.id]:
//                                                                                     [
//                                                                                         ...existing,
//                                                                                         option.id,
//                                                                                     ],
//                                                                             },
//                                                                         );
//                                                                     } else {
//                                                                         surveyForm.setData(
//                                                                             'answers',
//                                                                             {
//                                                                                 ...surveyForm
//                                                                                     .data
//                                                                                     .answers,
//                                                                                 [question.id]:
//                                                                                     existing.filter(
//                                                                                         (
//                                                                                             v,
//                                                                                         ) =>
//                                                                                             v !==
//                                                                                             option.id,
//                                                                                     ),
//                                                                             },
//                                                                         );
//                                                                     }
//                                                                 }}
//                                                             />

//                                                             <Label
//                                                                 htmlFor={`question_${question.id}_${option.id}`}
//                                                             >
//                                                                 {option.label}
//                                                             </Label>
//                                                         </div>
//                                                     ),
//                                                 )}
//                                             </div>
//                                         )}

//                                         {question.type === 'text' && (
//                                             <Input
//                                                 className="my-3"
//                                                 onChange={(e) =>
//                                                     surveyForm.setData(
//                                                         'answers',
//                                                         {
//                                                             ...surveyForm.data
//                                                                 .answers,
//                                                             [question.id]:
//                                                                 e.target.value,
//                                                         },
//                                                     )
//                                                 }
//                                             />
//                                         )}
//                                     </div>
//                                 ))}
//                             </div>
//                         </CardContent>
//                     </Card>
//                 ),
//             )}
//             <Button className="w-contain" onClick={() => submitSurvey()}>
//                 SUBMIT
//             </Button>

//             <div></div>
//         </div>
