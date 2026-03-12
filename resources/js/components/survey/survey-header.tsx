import { Label } from '../ui/label';

const SurveyHeader = () => {
    return (
        <div className="flex items-end justify-between">
            <div>
                <Label className="text-2xl font-semibold">Survey Results</Label>
                <div className="text-sm text-muted-foreground">
                    View survey access, QR code, and participant results.
                </div>
            </div>
        </div>
    );
};

export default SurveyHeader;
