import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from '@/components/ui/card';

import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    Colors,
    BarElement,
    CategoryScale,
    LinearScale,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import {
    ArrowLeft,
    MessageSquare,
    PersonStanding,
    Star,
    Table,
    ThumbsUp,
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { ca } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { route } from 'ziggy-js';
ChartJS.register(
    Colors,
    ArcElement,
    Tooltip,
    Legend,
    BarElement,
    CategoryScale,
    LinearScale,
    BarElement,
    CategoryScale,
    LinearScale,
    ChartDataLabels,
);
import errorAnimation from '../../../lottie/NoResult.json';
import { Empty, EmptyDescription, EmptyHeader } from '@/components/ui/empty';
import Lottie from 'lottie-react';

const SurveyStatistics = ({
    survey,
    stats,
    totalRespondents,
    participantsInfo,
    groupTextAnswer,
    surveyName,
}: any) => {
    const average = (stat: any) => {
        const weightedAverage = stat.reduce(
            (sum: any, item: any) => sum + item.avg_count * item.answer_count,
            0,
        );

        return totalRespondents === 0 ? 0 : weightedAverage / totalRespondents;
    };
    const getTopChoice = (items: any[]) => {
        if (!items?.length || totalRespondents === 0) return null;

        const top = items.reduce(
            (best, cur) =>
                (cur.answer_count ?? 0) > (best.answer_count ?? 0) ? cur : best,
            items[0],
        );

        const pct = ((top.answer_count / totalRespondents) * 100).toFixed(0);

        return { label: top.label, count: top.answer_count, pct };
    };
    const option = {
        type: 'bar',
        scales: {
            y: {
                beginAtZero: true,
                max: totalRespondents,
                ticks: {
                    stepSize: 1,
                },
            },
        },
        plugins: {
            datalabels: {
                align: 'top' as const,
                formatter: (
                    value: number,
                    ctx: { dataset: { data: any[] } },
                ) => {
                    const sum = ctx.dataset.data.reduce(
                        (a: number, b: number) => a + b,
                        0,
                    );
                    const percentage = ((value / sum) * 100).toFixed(1) + '%';
                    return `${value}-(${percentage})`;
                },
            },
            legend: {
                display: false,
            },
        },
    };
    console.log(survey);
    return (
        <div className="flex min-h-screen flex-col items-center gap-6 pt-6">
            <Head title={surveyName}></Head>
            {totalRespondents === 0 ? (
                <>
                    <Empty>
                        <Lottie
                            loop={true}
                            className="h-auto w-[20%]"
                            animationData={errorAnimation}
                        ></Lottie>

                        <EmptyHeader>
                            <EmptyDescription>
                                No Records Found
                            </EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                </>
            ) : (
                <>
                    <Button className="fixed left-5">
                        <Link
                            href={route('survey.index', {
                                survey: survey,
                            })}
                        >
                            <ArrowLeft></ArrowLeft>
                        </Link>
                    </Button>
                    <Card className="w-full max-w-4xl">
                        <CardContent className="p-6">
                            <div className="flex justify-between">
                                <Label className="text-lg font-semibold">
                                    {totalRespondents} Responses
                                </Label>
                                <Button className="bg-chart-3">
                                    <Link
                                        className="flex flex-row gap-2"
                                        href={route('submission.index', {
                                            survey: survey,
                                        })}
                                    >
                                        View in Table <Table></Table>
                                    </Link>
                                </Button>
                            </div>
                            <div className="mt-4 max-h-40 space-y-2 overflow-y-auto">
                                {participantsInfo.map((participant: any) => (
                                    <Link
                                        href={route('submission.show', {
                                            survey: survey,
                                            submission:
                                                participant.survey_submission_id,
                                        })}
                                        key={participant.email}
                                        className="block rounded-md border px-3 py-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                    >
                                        {participant.email}
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    {Object.entries(stats).map(
                        ([category, questionItems]: any) => (
                            <div key={category} className="w-full max-w-4xl">
                                <div className="flex w-full flex-row justify-between gap-2 rounded-xl border bg-chart-2 p-2 py-3 text-left font-bold text-white">
                                    <div className="flex flex-row gap-2">
                                        <MessageSquare />
                                        {category}
                                    </div>
                                    <Badge>
                                        {category === 'Open Ended' ? (
                                            '3 '
                                        ) : (
                                            <>
                                                {
                                                    Object.entries(
                                                        questionItems,
                                                    ).length
                                                }
                                            </>
                                        )}{' '}
                                        Questions
                                    </Badge>
                                </div>

                                {Object.entries(questionItems).map(
                                    ([key, items]: any) => {
                                        const r = average(items).toFixed(2);
                                        const topChoice = getTopChoice(items);

                                        const data = {
                                            labels: items.map(
                                                (o: any) => o.label,
                                            ),
                                            datasets: [
                                                {
                                                    data: items.map(
                                                        (a: any) =>
                                                            a.answer_count,
                                                    ),
                                                    label: 'Responses',
                                                    categoryPercentage: 0.6,
                                                    barPercentage: 0.8,
                                                    backgroundColor: [
                                                        'rgba(255,99,132,0.2)',
                                                        'rgba(255,159,64,0.2)',
                                                        'rgba(255,205,86,0.2)',
                                                        'rgba(75,192,192,0.2)',
                                                        'rgba(54,162,235,0.2)',
                                                    ],
                                                    borderColor: [
                                                        'rgb(255,99,132)',
                                                        'rgb(255,159,64)',
                                                        'rgb(255,205,86)',
                                                        'rgb(75,192,192)',
                                                        'rgb(54,162,235)',
                                                    ],
                                                    borderWidth: 1,
                                                },
                                            ],
                                        };

                                        return (
                                            <Card key={key} className="my-2">
                                                <CardContent className="p-4">
                                                    <div className="text-left">
                                                        <div className="flex flex-row justify-between">
                                                            <Label className="text-lg font-semibold">
                                                                {
                                                                    items[0]
                                                                        .question_name
                                                                }
                                                            </Label>{' '}
                                                            {Number(r) > 0 && (
                                                                <Badge>
                                                                    <Star></Star>
                                                                    {r}
                                                                    /5
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div
                                                        className={cn(
                                                            'grid gap-2 p-2',
                                                            category ===
                                                                'Open Ended'
                                                                ? 'grid-cols-2'
                                                                : 'grid-cols-3',
                                                        )}
                                                    >
                                                        {Number(r) > 0 && (
                                                            <Card className="bg-muted/40">
                                                                <CardContent>
                                                                    <Label className="flex flex-row items-center gap-2">
                                                                        <Star fill="gold" />
                                                                        Avg
                                                                        Rating:
                                                                    </Label>
                                                                    <p className="mt-2 text-xs">
                                                                        <span className="text-xl font-bold">
                                                                            {r}
                                                                        </span>
                                                                        /5
                                                                    </p>
                                                                </CardContent>
                                                            </Card>
                                                        )}

                                                        <Card className="bg-muted/40">
                                                            <CardContent>
                                                                <Label className="flex flex-row items-center gap-2">
                                                                    <PersonStanding fill="gold" />
                                                                    Responses
                                                                </Label>
                                                                <p className="mt-2 text-xl font-bold">
                                                                    {
                                                                        totalRespondents
                                                                    }
                                                                </p>
                                                            </CardContent>
                                                        </Card>

                                                        <Card className="bg-muted/40">
                                                            <CardContent>
                                                                <Label className="flex flex-row items-center gap-2">
                                                                    <ThumbsUp />
                                                                    Top Choice
                                                                </Label>
                                                                <p className="mt-2 text-xl font-bold">
                                                                    {
                                                                        topChoice?.label
                                                                    }
                                                                    <span className="ml-2 text-xs font-light">
                                                                        (
                                                                        {
                                                                            topChoice?.pct
                                                                        }
                                                                        %)
                                                                    </span>
                                                                </p>
                                                            </CardContent>
                                                        </Card>
                                                    </div>

                                                    {/* Chart */}
                                                    <div className="flex h-80 items-center justify-center p-2">
                                                        <Bar
                                                            data={data}
                                                            options={
                                                                option as any
                                                            }
                                                        />
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        );
                                    },
                                )}
                            </div>
                        ),
                    )}
                    {/* Text Answers */}
                    {Object.entries(groupTextAnswer).map(
                        ([category, answers]: any) => (
                            <Card key={category} className="w-full max-w-4xl">
                                <CardContent className="max-h-[40%] space-y-4">
                                    <h2 className="text-xl font-semibold">
                                        {category}
                                    </h2>

                                    <div className="mt-4 max-h-40 space-y-2 overflow-y-auto">
                                        {answers.map(
                                            (answer: any, i: number) => (
                                                <>
                                                    <div
                                                        key={i}
                                                        className="rounded-md border px-3 py-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                                    >
                                                        {answer.text_answer}
                                                    </div>
                                                </>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ),
                    )}{' '}
                </>
            )}
        </div>
    );
};

export default SurveyStatistics;
