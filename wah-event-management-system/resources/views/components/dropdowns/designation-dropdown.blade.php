@props(['selected'])
@php
    $options = [
        'Others' => 'Not Applicable',
        'Barangay Health Worker' => 'Barangay Health Worker',
        'Clerk' => 'Clerk',
        'Dental Aide' => 'Dental Aide',
        'Dentist' => 'Dentist',
        'Encoder' => 'Encoder',
        'Lab Aide' => 'Lab Aide',
        'Physician' => 'Physician',
        'Medical Technologist' => 'Medical Technologist',
        'Municipal Social Welfare and Development Officer' => 'Municipal Social Welfare and Development Officer',
        'Midwife' => 'Midwife',
        'Nursing Attendant' => 'Nursing Attendant',
        'Nurse Deployment Program' => 'Nurse Deployment Program',
        'Nutritionists/Dietitians' => 'Nutritionists/Dietitians',
        'Public Health Assistant' => 'Public Health Assistant',
        'Pharmacist' => 'Pharmacist',
        'Radiologist' => 'Radiologist',
        'Rural Health Midwives Placement Program' => 'Rural Health Midwives Placement Program',
        'Nurse' => 'Nurse',
        'Sanitary Engineers' => 'Sanitary Engineers',
        'Sanitation Inspector' => 'Sanitation Inspector',
        'Women and Children\'s Protection Desk Officer' => 'Women and Children\'s Protection Desk Officer',
    ];
@endphp

<x-dropdowns.multi-dropdown :options="$options" :selected="$selected" {{$attributes}}>
</x-dropdowns.multi-dropdown>