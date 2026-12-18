<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generate MR</title>
    <link href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body {
            font-family: 'Arial', sans-serif;
            background: #fff;
        }
        .container {
            width: 100%;
            max-width: 100%;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 0;
        }
        .header img {
            height: 120px;
            margin-bottom: 0;
        }
        .header h2 {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 0;
            color: #222;
        }
        .header h4 {
            font-size: 1.2rem;
            margin-top: 0;
            color: #222;
        }
        .info-table {
            width: 100%;
            margin-bottom: 0.5rem;
        }
        .info-table td {
            padding: 2px 8px;
            font-size: 1rem;
        }
        .assign-table {
            width: 100%;
            margin-bottom: 0.5rem;
        }
        .assign-table td {
            padding: 2px 8px;
            font-size: 1rem;
        }
        .main-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 0.5rem;
        }
        .main-table th, .main-table td {
            border: 1px solid #222;
            padding: 4px 8px;
            font-size: 1rem;
        }
        .main-table th {
            background: #eaeaea;
            font-weight: bold;
            text-align: center;
        }
        .main-table td {
            text-align: left;
        }
        .returned-title {
            text-align: left;
            font-weight: bold;
            padding-left: 2px;
            color: #222;
        }
        .footer-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1rem;
        }
        .footer-table td {
            border: 1px solid #222;
            padding: 4px 8px;
            font-size: 1rem;
        }
        .footer-table .footer-label {
            font-weight: bold;
            text-align: center;
            background: #eaeaea;
        }
        .footer-table .footer-value {
            text-align: left;
        }
        .footer {
            margin-top: 10px;
            color: #222;
            font-size: 0.95rem;
        }
        .print-btn-center {
            display: flex;
            justify-content: center;
            margin-top: 30px;
            margin-bottom: 10px;
        }
        .print-value {
            display: none;
        }
    @media print {
    html, body {
        width: 14in !important;
        height: 8.5in !important;
        margin: 0 !important;
        padding: 0 !important;
    }

    .footer-bottom-left {
        position: fixed !important;
        bottom: 0.3in !important;
        left: 0.5in !important;
        width: 100%;
        display: block !important;
    }

    @page {
        size: landscape;
        margin: 0.5in;
    }

    @page :not(:first) {
        margin-top: 1in; 
    }

    .inventory-table tbody tr:nth-of-type(10n) {
        page-break-after: always !important;
    }

    .returned-equipments-section { 
        page-break-before: auto !important;
        background-color: white !important;
        position: relative !important;
        z-index: 10;
    }

    .print-btn, .print-btn-center, .print-btn-top-right, input, select { 
        display: none !important; 
    }
    .print-value { display: inline !important; }
    }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img src="{{ asset('WAH_ICON_NO_BG.png') }}" alt="WAH Logo">
            <h2>Wireless Access for Health</h2>
            <h4>Annual Inventory {{ date('Y')}}</h4>
        </div>
        <div class="content">
            <table class="info-table">
                <tr>
                    <td><strong>Office:</strong> WAH Office</td>
                    <td style="text-align:right;"><strong>Date:</strong> {{ ($assignedItems->isNotEmpty() && $assignedItems->first()->assign_date) ? $assignedItems->first()->assign_date->format('F d, Y') : now()->format('F d, Y') }}</td>
                </tr>
                <tr>
                    <td><strong>Assigned to:</strong> <span style="border-bottom: 1px solid #222; padding: 0 30px;">{{ $user->fname }} {{ $user->lname }}</span></td>
                    <td style="text-align:right;"><strong>Time:</strong> {{ now()->format('h:iA') }}</td>
                </tr>
            </table>
            <table class="main-table" style="table-layout: fixed; width: 100%;">
                <thead>
                    <tr>
                        <th style="width: 7.5%">Item No.</th>
                        <th style="width: 15%">Equipment</th>
                        <th style="width: 10%">From</th>
                        <th style="width: 12%">Property #</th>
                        <th style="width: 12%">Brand</th>
                        <th style="width: 22%">Specification</th>
                        <th style="width: 7.5%">Status</th>
                        <th style="width: 7.5%">Checked</th>
                        <th style="width: 7.5%">Comment</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($assignedItems as $index => $item)
                        <tr>
                            <td>{{ $index + 1 }}</td>
                            <td>{{ $item->item->name }}</td>
                            <td>
                                <span class="print-value">WAH</span>
                                <input type="text" name="from_{{ $index }}" value="WAH" style="width: 80px;">
                            </td>
                            <td>{{ $item->item->id }}</td>
                            <td>{{ $item->item->brand ?? '-' }}</td>
                            <td>{{ $item->item->description ?? '-' }}</td>
                            <td>{{ $item->item->status ?? 'Working' }}</td>
                            <td>
                                <span class="print-value">OK</span>
                                <select name="checked_{{ $index }}">
                                    <option value="OK" selected>OK</option>
                                    <option value="Not OK">Not OK</option>
                                </select>
                            </td>
                            <td></td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="9" class="text-center">No items assigned to this user.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
            <div class="returned-equipments-section">
                <div class="returned-title">Returned Equipments</div>
                <table class="main-table" style="table-layout: fixed; width: 100%;">
                <thead>
                    <tr>
                        <th style="width: 7.5%">Item No.</th>
                        <th style="width: 15%">Equipment</th>
                        <th style="width: 10%">From</th>
                        <th style="width: 12%">Property #</th>
                        <th style="width: 12%">Brand</th>
                        <th style="width: 22%">Specification</th>
                        <th style="width: 7.5%">Status</th>
                        <th style="width: 7.5%">Checked</th>
                        <th style="width: 7.5%">Comment</th>
                    </tr>
                </thead>
                <tbody>
                    @php $rowCount = count($assignedItems); @endphp
                    @if(isset($returnedItems) && count($returnedItems))
                        @foreach($returnedItems as $index => $returned)
                            <tr>
                                <td style="width: 7.5%">{{ $returned->item_no ?? '' }}</td>
                                <td style="width: 15%">{{ $returned->equipment ?? '' }}</td>
                                <td style="width: 10%">{{ $returned->from ?? '' }}</td>
                                <td style="width: 12%">{{ $returned->property_no ?? '' }}</td>
                                <td style="width: 12%">{{ $returned->brand ?? '' }}</td>
                                <td style="width: 22%">{{ $returned->specification ?? '' }}</td>
                                <td style="width: 7.5%">{{ $returned->status ?? '' }}</td>
                                <td style="width: 7.5%">{{ $returned->checked ?? '' }}</td>
                                <td style="width: 7.5%">{{ $returned->comment ?? '' }}</td>
                            </tr>
                        @endforeach
                        @for($i = count($returnedItems); $i < $rowCount; $i++)
                            <tr>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 15%">&nbsp;</td>
                                <td style="width: 10%">&nbsp;</td>
                                <td style="width: 12%">&nbsp;</td>
                                <td style="width: 12%">&nbsp;</td>
                                <td style="width: 22%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                            </tr>
                        @endfor
                    @else
                        @for($i = 0; $i < $rowCount; $i++)
                            <tr>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 15%">&nbsp;</td>
                                <td style="width: 10%">&nbsp;</td>
                                <td style="width: 12%">&nbsp;</td>
                                <td style="width: 12%">&nbsp;</td>
                                <td style="width: 22%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                                <td style="width: 7.5%">&nbsp;</td>
                            </tr>
                        @endfor
                    @endif
                </tbody>
            </table>
            </div>
            <table class="footer-table">
                @php
                    $defaultCheckedDesignation = $checkedByDesignation ?? 'N/A';
                    $defaultApprovedDesignation = $approvedByDesignation ?? 'N/A';
                @endphp
                @php
                    $defaultCheckedName = $checkedByName ?? 'N/A';
                    $defaultCheckedDesignation = $checkedByDesignation ?? 'N/A';
                    $defaultApprovedName = $approvedByName ?? 'N/A';
                    $defaultApprovedDesignation = $approvedByDesignation ?? 'N/A';
                @endphp
                <tr>
                    <td class="footer-label" style="width: 10%; text-align: left;"></td>
                    <td class="footer-label" style="width: 30;">ASSIGNED TO:</td>
                    <td class="footer-label" style="width: 30%;">CHECKED BY:</td>
                    <td class="footer-label" style="width: 30%;">APPROVED BY:</td>
                </tr>
                <tr>
                    <td class="footer-value" style="text-align: left;">Signature:</td>
                    <td class="footer-value"></td>
                    <td class="footer-value"></td>
                    <td class="footer-value"></td>
                </tr>
                <tr>
                    <td class="footer-value" style="text-align: left;">Name:</td>
                    <td class="footer-value">{{ $user->fname }} {{ $user->lname }}</td>
                    <td class="footer-value">
                        <span id="checkedByPrint" class="print-value">{{ $defaultCheckedName }}</span>
                        <select id="checkedBySelect" style="width: 95%; border: 1px solid #111; font-size: 14px;">
                            @foreach($signatoryUsers as $signatoryUser)
                                @php
                                    $fullName = trim(($signatoryUser->fname ?? '') . ' ' . ($signatoryUser->lname ?? ''));
                                @endphp
                                <option value="{{ $fullName }}" data-position="{{ $signatoryUser->position }}" {{ $fullName === $defaultCheckedName ? 'selected' : '' }}>
                                    {{ $fullName }}
                                </option>
                            @endforeach
                            @if($signatoryUsers->isEmpty())
                                <option value="{{ $defaultCheckedName }}" data-position="{{ $defaultCheckedDesignation }}" selected>{{ $defaultCheckedName }}</option>
                            @endif
                        </select>
                    </td>
                    <td class="footer-value">
                        <span id="approvedByPrint" class="print-value">{{ $defaultApprovedName }}</span>
                        <select id="approvedBySelect" style="width: 95%; border: 1px solid #111; font-size: 14px;">
                            @foreach($signatoryUsers as $signatoryUser)
                                @php
                                    $fullName = trim(($signatoryUser->fname ?? '') . ' ' . ($signatoryUser->lname ?? ''));
                                @endphp
                                <option value="{{ $fullName }}" data-position="{{ $signatoryUser->position }}" {{ $fullName === $defaultApprovedName ? 'selected' : '' }}>
                                    {{ $fullName }}
                                </option>
                            @endforeach
                            @if($signatoryUsers->isEmpty())
                                <option value="{{ $defaultApprovedName }}" data-position="{{ $defaultApprovedDesignation }}" selected>{{ $defaultApprovedName }}</option>
                            @endif
                        </select>
                    </td>
                </tr>
                <tr>
                    <td class="footer-value" style="text-align: left;">Designation:</td>
                    <td class="footer-value">{{ $assignedToDesignation ?? 'Health Program Partner' }}</td>
                    <td class="footer-value"><span id="checkedDesignation">{{ $defaultCheckedDesignation }}</span></td>
                    <td class="footer-value"><span id="approvedDesignation">{{ $defaultApprovedDesignation }}</span></td>
                </tr>
                <tr>
                    <td class="footer-value" style="text-align: left;">Date:</td>
                    <td class="footer-value">{{ ($assignedItems->isNotEmpty() && $assignedItems->first()->assign_date) ? $assignedItems->first()->assign_date->format('F d, Y') : now()->format('F d, Y') }}</td>
                    <td class="footer-value"></td>
                    <td class="footer-value"></td>
                </tr>
            </table>
            <div class="print-btn-top-right">
                <button class="btn btn-primary print-btn" onclick="window.print()">Print</button>
            </div>
            <style>
                .print-btn-top-right {
                    position: absolute;
                    top: 30px;
                    right: 60px;
                    z-index: 10;
                }
                @media print {
                    .print-btn-top-right { display: none !important; }
                }
            </style>
            <div class="footer footer-bottom-right">
                <div style="text-align: right; margin-top: 30px;">
                    <span style="font-weight: bold; color: #2a7ae2; font-size: 1rem;">For Healthier, Happier Communities</span><br>
                    <span style="font-size: 0.95rem; color: #222;">Webpage: <span style="color:#2a7ae2">http://wah.ph/</span> Email Address: <span style="color:#2a7ae2">wah.pilipinas@wah.ph</span></span><br>
                    <span style="font-size: 0.95rem; color: #222;">Facebook: <span style="color:#2a7ae2">wah.ph</span> Twitter: <span style="color:#2a7ae2">@wah_team</span> Instagram: <span style="color:#2a7ae2">@wah_team</span> LinkedIn: <span style="color:#2a7ae2">@wah.ph</span></span>
                </div>
            </div>
            <style>
                @media screen {
                    .footer-bottom-left {
                        position: relative;
                        margin-left: 40px;
                        margin-bottom: 30px;
                        width: auto;
                    }
                }
                @media print {
                    .footer-bottom-left {
                        position: fixed;
                        left: 40px;
                        bottom: 30px;
                        width: auto;
                    }
                }
            </style>
        </div>
    </div>

    <script>
        (function () {
            const checkedSelect = document.getElementById('checkedBySelect');
            const approvedSelect = document.getElementById('approvedBySelect');
            const checkedDesignation = document.getElementById('checkedDesignation');
            const approvedDesignation = document.getElementById('approvedDesignation');
            const checkedByPrint = document.getElementById('checkedByPrint');
            const approvedByPrint = document.getElementById('approvedByPrint');

            function updateDesignation(selectEl, targetEl, fallback) {
                if (!selectEl || !targetEl) return;
                const option = selectEl.options[selectEl.selectedIndex];
                const position = option ? option.getAttribute('data-position') : '';
                targetEl.textContent = position && position.trim() ? position : fallback;
            }

            function updatePrintName(selectEl, targetEl) {
                if (!selectEl || !targetEl) return;
                const option = selectEl.options[selectEl.selectedIndex];
                const name = option ? option.textContent : '';
                targetEl.textContent = name && name.trim() ? name.trim() : 'N/A';
            }

            const checkedFallback = @json($defaultCheckedDesignation);
            const approvedFallback = @json($defaultApprovedDesignation);

            if (checkedSelect) {
                checkedSelect.addEventListener('change', function () {
                    updateDesignation(checkedSelect, checkedDesignation, checkedFallback);
                    updatePrintName(checkedSelect, checkedByPrint);
                });
                updateDesignation(checkedSelect, checkedDesignation, checkedFallback);
                updatePrintName(checkedSelect, checkedByPrint);
            }

            if (approvedSelect) {
                approvedSelect.addEventListener('change', function () {
                    updateDesignation(approvedSelect, approvedDesignation, approvedFallback);
                    updatePrintName(approvedSelect, approvedByPrint);
                });
                updateDesignation(approvedSelect, approvedDesignation, approvedFallback);
                updatePrintName(approvedSelect, approvedByPrint);
            }
        })();
    </script>
</body>
</html>