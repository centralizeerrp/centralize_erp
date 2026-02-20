import { useReducer } from 'react';

type EventTypeSelection =
    | 'Training'
    | 'Meeting'
    | 'Cluster Assembly'
    | 'Workshop';

type ClusterType = {
    region_select: string;
    province_select: string;
    municipality_select: string;
    barangay_select: string;
    cluster_name: string;
    facilities_select?: string[];
    address: string;
};

export type EventType = {
    event_name: string;
    start_date: string;
    end_date: string;
    event_type: EventTypeSelection;
    cluster?: ClusterType[];
    region_select?: string;
    province_select?: string;
    municipality_select?: string;
    barangay_select?: string;
    facilities_select: string;
    address: string;
    signatory: string;
    position: string;
};
type EventAction =
    | {
          type: 'UPDATE_FIELD';
          field: keyof EventType;
          value: string | ClusterType[];
      }
    | {
          type: 'DELETE';
      };
const initialValue: EventType = {
    event_name: '',
    start_date: '',
    end_date: '',
    event_type: 'Training',
    cluster: [],
    province_select: '',
    region_select: '',
    municipality_select: '',
    barangay_select: '',
    facilities_select: '',
    address: '',
    signatory: '',
    position: '',
};

function reducer(state: EventType, action: EventAction) {
    const actionType = action.type;

    switch (actionType) {
        case 'UPDATE_FIELD': {
            return { ...state, [action.field]: action.value };
        }
        case 'DELETE': {
            return initialValue;
        }
        default:
            return state;
    }
}

export function useFillForms() {
    const [state, dispatch] = useReducer(reducer, initialValue);
    return { state, dispatch };
}
