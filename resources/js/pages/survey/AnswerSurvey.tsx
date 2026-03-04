import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldGroup, FieldLabel } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';
import toast from 'react-hot-toast';
import { sub } from 'date-fns';

type qType = {
    category: string;
    created_at: string;
    id: number;
    question_name: string;
    survey_question_option: any[];
    type: string;
    updated_at: string;
};

const AnswerSurvey = ({ questions, event, survey }: any) => {
    console.log(questions);
    const surveyForm = useForm({
        answers: {} as Record<number, string>,
    });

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
    return (
        <div className="flex h-screen flex-col items-center">
            <Card className="mt-5 w-[50%]">
                <CardContent>
                    <Label className="text-xl">POST EVALUATION FORM</Label>
                    <CardDescription>
                        We value your feedback. Please take a few minutes to
                        share your experience with us to help us improve future
                        events.
                    </CardDescription>
                </CardContent>
            </Card>

            {Object.entries(questions).map(
                ([category, categoryQuestions]: any, index) => (
                    <Card key={categoryQuestions.id} className="my-5 w-[50%]">
                        <CardContent>
                            <Card>
                                <Label className="mx-auto text-xl font-bold">
                                    {category}
                                </Label>
                            </Card>

                            <div className="mt-2">
                                {categoryQuestions.map((question: any) => (
                                    <div key={question.id}>
                                        <Label className="font-bold">
                                            {counter++}.{' '}
                                            {question.question_name}
                                        </Label>

                                        {question.type === 'rating' ||
                                        question.type === 'checkbox' ? (
                                            <RadioGroup
                                                required
                                                className="my-5 w-fit"
                                                onValueChange={(value) =>
                                                    surveyForm.setData(
                                                        'answers',
                                                        {
                                                            ...(surveyForm.data
                                                                .answers ?? []),
                                                            [question.id]:
                                                                value,
                                                        },
                                                    )
                                                }
                                            >
                                                {question.survey_question_options.map(
                                                    (option: any) => (
                                                        <div key={option.id}>
                                                            <div className="flex items-center gap-3">
                                                                <RadioGroupItem
                                                                    required
                                                                    value={
                                                                        option.id
                                                                    }
                                                                    id={`question_${option.question_id}-${option.id}`}
                                                                />
                                                                <Label
                                                                    htmlFor={`question_${option.question_id}`}
                                                                >
                                                                    {
                                                                        option.label
                                                                    }
                                                                </Label>
                                                            </div>
                                                        </div>
                                                    ),
                                                )}
                                            </RadioGroup>
                                        ) : (
                                            <Input
                                                required
                                                className="my-3"
                                                onChange={(e) => {
                                                    surveyForm.setData(
                                                        'answers',
                                                        {
                                                            ...surveyForm.data
                                                                .answers,
                                                            [question.id]:
                                                                e.target.value,
                                                        },
                                                    );
                                                }}
                                            ></Input>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ),
            )}
            <Button className="w-contain" onClick={() => submitSurvey()}>
                SUBMIT
            </Button>
        </div>
    );
};

export default AnswerSurvey;
