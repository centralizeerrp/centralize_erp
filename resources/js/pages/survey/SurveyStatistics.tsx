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
import { Bar, Pie } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Star } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Link } from '@inertiajs/react';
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

const SurveyStatistics = ({
    stats,
    totalRespondents,
    participantsInfo,
    groupTextAnswer,
}: any) => {
    console.log(groupTextAnswer);

    const average = (stat: any) => {
        const weightedAverage = stat.reduce(
            (sum: any, item: any) => sum + item.avg_count * item.answer_count,
            0,
        );

        return totalRespondents === 0 ? 0 : weightedAverage / totalRespondents;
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
    return (
        <div className="flex min-h-screen flex-col items-center">
            <Card className="mt-5 max-h-[20%] w-[60%]">
                <Label className="px-6">{totalRespondents} Responses</Label>

                <CardContent className="flex h-20 flex-col gap-2 overflow-y-scroll">
                    {participantsInfo.map((participant: any) => (
                        <Link className="rounded-md bg-gray-100 px-1 py-2">
                            <Label>{participant.email}</Label>
                        </Link>
                    ))}
                </CardContent>
            </Card>
            {Object.entries(stats).map(([questionId, stat]: any) => {
                const r = average(stat).toFixed(2);
                const data = {
                    labels: stat.map((o: any) => o.label),

                    datasets: [
                        {
                            categoryPercentage: 0.6,
                            barPercentage: 0.8,

                            data: stat.map((a: any) => a.answer_count),
                            label: 'Responses',
                            hoverOffset: 4,
                            backgroundColor: [
                                'rgba(255, 99, 132, 0.2)',
                                'rgba(255, 159, 64, 0.2)',
                                'rgba(255, 205, 86, 0.2)',
                                'rgba(75, 192, 192, 0.2)',
                                'rgba(54, 162, 235, 0.2)',
                                'rgba(153, 102, 255, 0.2)',
                                'rgba(201, 203, 207, 0.2)',
                            ],
                            borderColor: [
                                'rgb(255, 99, 132)',
                                'rgb(255, 159, 64)',
                                'rgb(255, 205, 86)',
                                'rgb(75, 192, 192)',
                                'rgb(54, 162, 235)',
                                'rgb(153, 102, 255)',
                                'rgb(201, 203, 207)',
                            ],
                            borderWidth: 1,
                        },
                    ],
                };
                return (
                    <Card key={questionId} className="mx-5 my-2 w-[60%]">
                        <CardContent className="">
                            <div className="m-auto flex flex-col items-start justify-start">
                                <CardTitle className="m-auto text-xl">
                                    {stat[0].question_name}
                                </CardTitle>

                                {Number(r) > 0 && (
                                    <CardDescription className="mx-auto my-2 flex flex-row items-center justify-center text-xl">
                                        Average rating: {r}{' '}
                                        <Star fill="yellow"></Star>
                                    </CardDescription>
                                )}
                            </div>
                            <Card className="">
                                <div className="flex h-87.5 justify-center">
                                    <Bar
                                        data={data}
                                        key={`bar-${questionId}`}
                                        options={option}
                                    ></Bar>
                                </div>
                            </Card>
                        </CardContent>
                    </Card>
                );
            })}

            {Object.entries(groupTextAnswer).map(([category, answers]: any) => (
                <Card className="mx-5 my-2 w-[60%]">
                    <CardContent>
                        <CardTitle>{category}</CardTitle>
                        <CardDescription className="mt-2 flex flex-col gap-5">
                            {answers.map((answer: any) => (
                                <Label className="rounded-md bg-gray-100 px-1 py-2">
                                    {answer.text_answer}
                                </Label>
                            ))}
                        </CardDescription>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

export default SurveyStatistics;
