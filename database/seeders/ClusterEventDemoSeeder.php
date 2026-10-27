<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Cluster;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Facility;
use App\Models\Participant;
use App\Models\Province;
use App\Models\Region;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ClusterEventDemoSeeder extends Seeder
{
    /**
     * Create one Cluster event with mixed CPD / non-CPD participants.
     */
    public function run(): void
    {
        $user = User::query()->orderBy('id')->first()
            ?? User::factory()->create([
                'name' => 'Demo Admin',
                'email' => 'demo-admin@wahems.local',
            ]);

        $region = Region::query()->where('psgc_10_digit_code', '0300000000')->first()
            ?? Region::query()->first();
        $province = Province::query()->where('psgc_10_digit_code', '0306900000')->first()
            ?? Province::query()->first();

        $municipalityCode = '';
        $barangayCode = 'none';

        $facilities = Facility::query()
            ->whereNotNull('facility_name')
            ->where('facility_name', '!=', '')
            ->inRandomOrder()
            ->limit(6)
            ->get();

        if ($facilities->isEmpty()) {
            throw new \RuntimeException('No facilities found to attach to cluster participants.');
        }

        $firstNames = ['Ana', 'Ben', 'Carla', 'Diego', 'Elena', 'Felix', 'Grace', 'Hugo', 'Ivy', 'Jules', 'Kara', 'Luis', 'Mia', 'Noah', 'Olivia', 'Paolo', 'Quinn', 'Rita', 'Sam', 'Tina', 'Uma', 'Vince', 'Wendy', 'Xander', 'Yna', 'Zed', 'Alya', 'Boris', 'Cora', 'Dante'];
        $lastNames = ['Santos', 'Reyes', 'Cruz', 'Garcia', 'Lopez', 'Torres', 'Flores', 'Ramos', 'Mendoza', 'Gonzales', 'Navarro', 'Domingo', 'Bautista', 'Castillo', 'Villanueva'];
        $designations = ['Nurse', 'Physician', 'Midwife', 'Medical Technologist', 'Pharmacist', 'Admin Staff', 'Barangay Health Worker'];

        $start = Carbon::today()->subDays(3)->startOfDay();
        $end = Carbon::today()->addDays(2)->endOfDay();
        // Prefer a finished-looking window so Mark All Present (finished) can also be tested;
        // keep end in the past by 1 day if user wants finished — use Ongoing for flexibility.
        // Use Ongoing (start past, end future) so event shows as Ongoing with attendance days.

        $result = DB::transaction(function () use (
            $user,
            $region,
            $province,
            $municipalityCode,
            $barangayCode,
            $facilities,
            $firstNames,
            $lastNames,
            $designations,
            $start,
            $end,
        ) {
            $event = Event::create([
                'name' => 'Demo Cluster CPD Mix '.now()->format('Y-m-d H:i'),
                'code' => Str::random(20),
                'type' => 'Cluster',
                'user_id' => $user->id,
                'facility_code' => null,
                'start_at' => $start->toDateString(),
                'end_at' => $end->toDateString(),
                'region' => $region?->psgc_10_digit_code ?? '0300000000',
                'province' => $province?->psgc_10_digit_code ?? '0306900000',
                'municipality' => $municipalityCode,
                'barangay' => $barangayCode,
                'address' => 'Demo Training Venue',
                'leader' => 'Dr. Demo Leader',
                'position' => 'Provincial Health Officer',
                'required_hours' => 24,
                'is_registration_active' => true,
            ]);

            $clusterA = Cluster::create([
                'event_id' => $event->id,
                'cluster_name' => 'North Cluster',
                'region' => $event->region,
                'province' => $event->province,
                'municipality' => '',
                'barangay' => null,
                'require_signatory' => false,
                'signatory' => 'Dr. North Signatory',
                'position' => 'Cluster Lead',
            ]);

            $clusterB = Cluster::create([
                'event_id' => $event->id,
                'cluster_name' => 'South Cluster',
                'region' => $event->region,
                'province' => $event->province,
                'municipality' => '',
                'barangay' => null,
                'require_signatory' => false,
                'signatory' => 'Dr. South Signatory',
                'position' => 'Cluster Lead',
            ]);

            $clusters = [$clusterA, $clusterB];
            $participantCount = 30;
            $cpdCount = 0;
            $nonCpdCount = 0;

            for ($i = 0; $i < $participantCount; $i++) {
                $isCpd = (bool) random_int(0, 1);
                // Bias slightly toward a real mix: force first 12 CPD and next 10 non-CPD, rest random
                if ($i < 12) {
                    $isCpd = true;
                } elseif ($i < 22) {
                    $isCpd = false;
                }

                $first = $firstNames[$i % count($firstNames)];
                $last = $lastNames[$i % count($lastNames)];
                $email = sprintf(
                    'demo.cluster.%d.%s@example.test',
                    $event->id,
                    Str::lower(Str::random(6))
                );

                $participant = Participant::create([
                    'first_name' => $first,
                    'middle_initial' => chr(65 + ($i % 26)),
                    'last_name' => $last,
                    'suffix' => null,
                    'designation' => $designations[$i % count($designations)],
                    'age' => random_int(22, 60),
                    'birthday' => Carbon::today()->subYears(random_int(22, 60))->toDateString(),
                    'email' => $email,
                    'gender' => $i % 2 === 0 ? 'Female' : 'Male',
                    'mobile_number' => '09'.str_pad((string) random_int(0, 999999999), 9, '0', STR_PAD_LEFT),
                    'cpd' => $isCpd,
                    'prc_license' => $isCpd ? 'PRC-'.str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT) : null,
                    'expiry_date' => $isCpd ? Carbon::today()->addYears(2)->toDateString() : null,
                ]);

                $cluster = $clusters[$i % 2];
                $facility = $facilities[$i % $facilities->count()];
                $facilityName = $facility->facility_name ?: 'Demo Facility';

                $uniqueCode = Str::random(10);
                while (EventParticipant::where('attendance_code', $uniqueCode)->exists()) {
                    $uniqueCode = Str::random(10);
                }

                $eventParticipant = EventParticipant::create([
                    'event_id' => $event->id,
                    'participant_id' => $participant->id,
                    'cluster_id' => $cluster->id,
                    'facility_name' => $facilityName,
                    'registration_id' => $i + 1,
                    'total_hours_attended' => 0,
                    'attendance_code' => $uniqueCode,
                ]);

                foreach (CarbonPeriod::create($start->toDateString(), $end->toDateString()) as $day) {
                    Attendance::create([
                        'event_participants_id' => $eventParticipant->id,
                        'date_on' => $day->format('Y-m-d'),
                        'hasAttended' => 0,
                        'hours_attended' => 0,
                    ]);
                }

                if ($isCpd) {
                    $cpdCount++;
                } else {
                    $nonCpdCount++;
                }
            }

            return [
                'event' => $event,
                'clusterA' => $clusterA,
                'clusterB' => $clusterB,
                'cpd' => $cpdCount,
                'nonCpd' => $nonCpdCount,
                'total' => $participantCount,
            ];
        });

        $this->command?->info("Created Cluster event #{$result['event']->id}: {$result['event']->name}");
        $this->command?->info("Clusters: {$result['clusterA']->cluster_name} (#{$result['clusterA']->id}), {$result['clusterB']->cluster_name} (#{$result['clusterB']->id})");
        $this->command?->info("Participants: {$result['total']} total ({$result['cpd']} CPD, {$result['nonCpd']} non-CPD)");
        $this->command?->info('Open: /event/'.$result['event']->id.' or Certificates module');
    }
}
