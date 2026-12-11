<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\DataTableService;
use Inertia\Inertia;

class DashboardController extends Controller
{

    protected $datatable;
    protected $datatable1;

    public function __construct(DataTableService $datatable)
    {
        $this->datatable = $datatable;
    }

    public function index(Request $request)
    {

        if ($request->status) {

            $machines = DB::table('machine_list')
                ->where('status', $request->status)
                ->orderBy('id', 'desc')
                ->get(); // ✅ NO PAGINATION

            return Inertia::render('Dashboard', [
                'modalData' => $machines, // 👈 NEW
            ]);
        }

        $result = $this->datatable->handle(
            $request,
            'server25',
            'machine_list',
            [
                'conditions' => function ($query) {
                    return $query
                        ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                        ->where('machine_platform', '!=', 'granite')
                        ->orderBy('id', 'desc');
                },

                'searchColumns' => [
                    'machine_num',
                    'machine_feed_type',
                    'machine_manufacturer',
                    'machine_platform',
                    'pmnt_no',
                    'model',
                    'location',
                    'factory',
                    'serial',
                    'status',
                    'ownership'
                ],
            ]
        );

        $writeOffsMachine = DB::connection('server25')->table('machine_list')
            ->select('machine_num', 'serial', 'manufactured_date')
            ->where('status', 'Write-Off')
            ->get();



        foreach ($writeOffsMachine as $machine) {
            // Check kung existing na ang machine_num
            $exists = DB::connection('eeportal')->table('write_off_tbl')
                ->where('description', $machine->machine_num)
                ->exists();

            if (!$exists) {
                DB::connection('eeportal')->table('write_off_tbl')->insert([
                    'qty' => 1,
                    'serial_no' => $machine->serial,
                    'description' => $machine->machine_num,
                    'date_manufactured' => $machine->manufactured_date,
                    'remarks' => 'Added by system',
                ]);
            }
        }

        $empData = session('emp_data');
        // dd($empData);
        $totalMachines = DB::connection('server25')
            ->table('machine_list')
            ->where('status', '<>', 'Write-Off')
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->count();

        $consignedMachines = DB::connection('server25')
            ->table('machine_list')
            ->whereRaw("TRIM(LOWER(ownership)) = 'consigned'")
            ->where('status', '!=', 'Write-Off')
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->count();

        $ownedMachines = DB::connection('server25')
            ->table('machine_list')
            ->whereRaw("TRIM(LOWER(ownership)) = 'TSPI-OWNED'")
            ->where('status', '!=', 'Write-Off')
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->count();

        // Kunin lahat ng unique status values
        $uniqueStatuses = DB::connection('server25')
            ->table('machine_list')
            ->select('status')

            ->distinct()
            ->orderBy('status', 'asc')
            ->get()
            ->pluck('status');

        $statusCounts = [];

        // Loop sa bawat unique status para bilangin ang machines
        foreach ($uniqueStatuses as $status) {
            $statusCounts[] = [
                'label' => "$status",
                'count' => DB::connection('server25')
                    ->table('machine_list')
                    ->where('status', $status)
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->count(),
            ];
        }

        $writeoffMachines = DB::connection('server25')
            ->table('machine_list')
            ->where('status', 'Write-Off')
            ->count();

        $transferedMachines = DB::connection('server25')
            ->table('machine_list')
            ->where('status', 'Transferred Machine')
            ->count();



        $tnrPerPlatform = DB::connection('server25')
            ->table('machine_list')
            ->select('machine_platform', DB::raw('COUNT(*) as total'))
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->groupBy('machine_platform')
            ->get();

        $tnrByAge = DB::connection('server25')
            ->table('machine_list')
            ->selectRaw("
        CASE
            WHEN age BETWEEN 1 AND 5 THEN '1-5'
            WHEN age BETWEEN 6 AND 10 THEN '6-10'
            WHEN age BETWEEN 11 AND 15 THEN '11-15'
            ELSE '16+'
        END as age_range,
        COUNT(*) as total
    ")
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->groupBy('age_range')
            ->orderByRaw("
        FIELD(age_range, '1-5', '6-10', '11-15', '16+')
    ")
            ->get();

        $tnrPlatformAge1to5 = DB::connection('server25')
            ->table('machine_list')
            ->select('machine_platform', DB::raw('COUNT(*) as total'))
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->whereBetween('age', [1, 5]) // ✅ filter
            ->groupBy('machine_platform')
            ->orderByDesc('total')
            ->get();

        $tnrPerPlatformAge6to10 = DB::connection('server25')
            ->table('machine_list')
            ->select('machine_platform', DB::raw('COUNT(*) as total'))
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->whereBetween('age', [6, 10]) // ✅ filter
            ->groupBy('machine_platform')
            ->orderByDesc('total')
            ->get();

        $tnrPerPlatformAge11to15 = DB::connection('server25')
            ->table('machine_list')
            ->select('machine_platform', DB::raw('COUNT(*) as total'))
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->whereBetween('age', [11, 15]) // ✅ filter
            ->groupBy('machine_platform')
            ->orderByDesc('total')
            ->get();

        $tnrPerPlatformAge16Plus = DB::connection('server25')
            ->table('machine_list')
            ->select('machine_platform', DB::raw('COUNT(*) as total'))
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->where('age', '>', 15) // ✅ filter
            ->groupBy('machine_platform')
            ->orderByDesc('total')
            ->get();

        $ageGroups = [
            '1-5' => [1, 5],
            '6-10' => [6, 10],
            '11-15' => [11, 15],
            '16+' => [16, 100],
        ];

        // Table data
        $tnrTableData = [];

        foreach ($ageGroups as $label => [$min, $max]) {
            $row = ['age' => $label];

            $row['gravity'] = DB::connection('server25')
                ->table('machine_list')
                ->whereNotIn('status', ['Write-Off', 'In-Active'])
                ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                ->where('machine_platform', '!=', 'granite')
                ->whereBetween('age', [$min, $max])
                ->where('machine_platform', 'Gravity')
                ->count();

            $row['turret'] = DB::connection('server25')
                ->table('machine_list')
                ->whereNotIn('status', ['Write-Off', 'In-Active'])
                ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                ->where('machine_platform', '!=', 'granite')
                ->whereBetween('age', [$min, $max])
                ->where('machine_platform', 'Turret')
                ->count();

            $row['tray'] = DB::connection('server25')
                ->table('machine_list')
                ->whereNotIn('status', ['Write-Off', 'In-Active'])
                ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                ->where('machine_platform', '!=', 'granite')
                ->whereBetween('age', [$min, $max])
                ->where('machine_platform', 'Tray')
                ->count();

            $tnrTableData[] = $row;
        }

        // Pie chart data (per platform)
        $gravityPie = [];
        $turretPie = [];
        $trayPie = [];

        foreach ($ageGroups as $label => [$min, $max]) {
            $gravityPie[] = [
                'age' => $label,
                'total' => DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->whereBetween('age', [$min, $max])
                    ->where('machine_platform', 'Gravity')
                    ->count(),
            ];

            $turretPie[] = [
                'age' => $label,
                'total' => DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->whereBetween('age', [$min, $max])
                    ->where('machine_platform', 'Turret')
                    ->count(),
            ];

            $trayPie[] = [
                'age' => $label,
                'total' => DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->whereBetween('age', [$min, $max])
                    ->where('machine_platform', 'Tray')
                    ->count(),
            ];
        }


        // Gravity Pie chart data (per model)
        $gravityModels = DB::connection('server25')
            ->table('machine_list')
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->where('machine_platform', 'Gravity')
            ->distinct()
            ->pluck('model');

        $tnrGravityTable = [];
        $gravityPieData = [];

        foreach ($gravityModels as $model) {
            $row = ['model' => $model];
            $overallTotal = 0;

            foreach ($ageGroups as $label => [$min, $max]) {
                $count = DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->where('machine_platform', 'Gravity')
                    ->where('model', $model)
                    ->whereBetween('age', [$min, $max])
                    ->count();

                $row[$label] = $count;
                $overallTotal += $count;

                // Build pie data per model
                if (!isset($gravityPieData[$model])) {
                    $gravityPieData[$model] = [];
                }
                $gravityPieData[$model][] = [
                    'age' => $label,
                    'total' => $count
                ];
            }

            $row['overall_total'] = $overallTotal;
            $tnrGravityTable[] = $row;
        }

        // turret Pie chart data (per model)
        $turretModels = DB::connection('server25')
            ->table('machine_list')
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->where('machine_platform', 'TURRET')
            ->distinct()
            ->pluck('model');

        $tnrTurretTable = [];
        $turretPieData = [];

        foreach ($turretModels as $model) {
            $row = ['model' => $model];
            $overallTotal = 0;

            foreach ($ageGroups as $label => [$min, $max]) {
                $count = DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->where('machine_platform', 'TURRET')
                    ->where('model', $model)
                    ->whereBetween('age', [$min, $max])
                    ->count();

                $row[$label] = $count;
                $overallTotal += $count;

                // Build pie data per model
                if (!isset($turretPieData[$model])) {
                    $turretPieData[$model] = [];
                }
                $turretPieData[$model][] = [
                    'age' => $label,
                    'total' => $count
                ];
            }

            $row['overall_total'] = $overallTotal;
            $tnrTurretTable[] = $row;
        }

        // tray Pie chart data (per model)
        $trayModels = DB::connection('server25')
            ->table('machine_list')
            ->whereNotIn('status', ['Write-Off', 'In-Active'])
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->where('machine_platform', 'TRAY')
            ->distinct()
            ->pluck('model');

        $tnrTrayTable = [];
        $trayPieData = [];

        foreach ($trayModels as $model) {
            $row = ['model' => $model];
            $overallTotal = 0;

            foreach ($ageGroups as $label => [$min, $max]) {
                $count = DB::connection('server25')
                    ->table('machine_list')
                    ->whereNotIn('status', ['Write-Off', 'In-Active'])
                    ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
                    ->where('machine_platform', '!=', 'granite')
                    ->where('machine_platform', 'TRAY')
                    ->where('model', $model)
                    ->whereBetween('age', [$min, $max])
                    ->count();

                $row[$label] = $count;
                $overallTotal += $count;

                // Build pie data per model
                if (!isset($trayPieData[$model])) {
                    $trayPieData[$model] = [];
                }
                $trayPieData[$model][] = [
                    'age' => $label,
                    'total' => $count
                ];
            }

            $row['overall_total'] = $overallTotal;
            $tnrTrayTable[] = $row;
        }

        return Inertia::render('Dashboard', [
            'tableData' => $result['data'], // for main table
            'modalData' => $machines ?? [], // for modal
            'tableFilters' => $request->only([
                'search',
                'perPage',
                'sortBy',
                'sortDirection',
                'start',
                'end',
                'dropdownSearchValue',
                'dropdownFields',
            ]),
            'totalMachines' => $totalMachines,
            'consignedMachines' => $consignedMachines,
            'ownedMachines' => $ownedMachines,
            'writeoffMachines' => $writeoffMachines,
            'transferedMachines' => $transferedMachines,
            'statuses' => $statusCounts,
            'emp_data' => session('emp_data') ?? [],

            'tnrPerPlatform' => $tnrPerPlatform,
            'tnrByAge' => $tnrByAge,
            'tnrPlatformAge1to5' => $tnrPlatformAge1to5,
            'tnrPerPlatformAge6to10' => $tnrPerPlatformAge6to10,
            'tnrPerPlatformAge11to15' => $tnrPerPlatformAge11to15,
            'tnrPerPlatformAge16Plus' => $tnrPerPlatformAge16Plus,

            'tnrTableData' => $tnrTableData,
            'ageGroups' => $ageGroups,
            'gravityPie' => $gravityPie,
            'turretPie' => $turretPie,
            'trayPie' => $trayPie,

            'tnrGravityTable' => $tnrGravityTable,
            'gravityPieData' => $gravityPieData,

            'tnrTurretTable' => $tnrTurretTable,
            'turretPieData' => $turretPieData,

            'tnrTrayTable' => $tnrTrayTable,
            'trayPieData' => $trayPieData,
        ]);
    }

    public function byStatus(Request $request)
    {
        return DB::connection('server25')->table('machine_list')
            ->whereIn('location', ['PL1', 'PL3', 'PL4', 'PL6'])
            ->where('machine_platform', '!=', 'granite')
            ->where('status', $request->status)
            ->orderBy('id', 'desc')
            ->get();
    }
}
