type SurveyQuestionType = {
    question_text: string;
    is_required: boolean;
    tempId: string;
    type: 'text' | 'radio' | 'multiple' | 'select' | 'rating';
    question_choices?: QuestionChoicesType[];
};

type QuestionChoicesType = {
    label: string;
    value: string;
    render_order: number;
};

type SurveyType = {
    title: string;
    description: string;
    survey_question: SurveyQuestionType[];
};
