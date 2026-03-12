import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';

import { Paperclip } from 'lucide-react';

import { route } from 'ziggy-js';

import { TablePagination } from '@/components/reusable/table-pagination';
import SurveyHeader from '@/components/survey/survey-header';
import SurveyContainer from '@/components/survey/survey-container';

const Survey = ({ surveys }: any) => {
    // Navigate to show QR page
    const handleCreateEventNavigate = (surveyId: number, eventId: number) => {
        router.get(
            route('survey.showQr', {
                eventId: eventId,
                surveyId: surveyId,
            }),
        );
    };
    return (
        <AppLayout>
            <Head title="Survey" />
            <div className="space-y-6 p-6">
                <SurveyHeader></SurveyHeader>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {(surveys?.data ?? []).map((survey: any) => (
                        <SurveyContainer
                            title={survey.title}
                            is_active={survey.is_active}
                            event_id={survey.event_id}
                            survey_id={survey.id}
                            handleCreateEventNavigate={() => {
                                handleCreateEventNavigate(
                                    survey.id,
                                    survey.event_id,
                                );
                            }}
                        ></SurveyContainer>
                    ))}
                </div>
            </div>

            <TablePagination links={surveys.links}></TablePagination>
        </AppLayout>
    );
};

export default Survey;
