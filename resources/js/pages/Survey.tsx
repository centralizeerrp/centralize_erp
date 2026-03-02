import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { useState } from 'react';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { route } from 'ziggy-js';

const Survey = () => {
    const [isCreateSurveyShown, toggleCreateSurvey] = useState<boolean>(false);

    const handleCreateEventNavigate = () => {
        router.get(route('survey.show'));
    };
    return (
        <AppLayout>
            <Head title="Survey" />

            <Button onClick={() => toggleCreateSurvey((prev) => !prev)}>
                <Plus></Plus>Create Survey
            </Button>

            <Dialog
                open={isCreateSurveyShown}
                onOpenChange={toggleCreateSurvey}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Assign the survey</DialogTitle>
                        <DialogDescription>
                            Choose the event you want to create a survey from
                        </DialogDescription>
                    </DialogHeader>

                    <Select>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a fruit" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Fruits</SelectLabel>
                                <SelectItem value="apple">Apple</SelectItem>
                                <SelectItem value="banana">Banana</SelectItem>
                                <SelectItem value="blueberry">
                                    Blueberry
                                </SelectItem>
                                <SelectItem value="grapes">Grapes</SelectItem>
                                <SelectItem value="pineapple">
                                    Pineapple
                                </SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>

                    <Button
                        type="button"
                        onClick={() => handleCreateEventNavigate()}
                    >
                        Proceed
                    </Button>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
};

export default Survey;
