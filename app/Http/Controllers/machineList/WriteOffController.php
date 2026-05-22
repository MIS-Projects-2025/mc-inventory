<?php

namespace App\Http\Controllers\machineList;

use App\Http\Controllers\Controller;
use App\Services\DataTableService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class WriteOffController extends Controller
{
    protected $datatable;
    protected $datatable1;

    public function __construct(DataTableService $datatable)
    {
        $this->datatable = $datatable;
    }


    public function index(Request $request)
    {
        $result = $this->datatable->handle(
            $request,
            'eeportal',
            'write_off_tbl',
            [
                'conditions' => function ($query) {
                    return $query
                        ->orderBy('id', 'desc');
                },

                'searchColumns' => ['qty', 'serial_no', 'description', 'date_manufactured'],
            ]
        );

        // FOR CSV EXPORTING
        if ($result instanceof \Symfony\Component\HttpFoundation\StreamedResponse) {
            return $result;
        }

        $machines = DB::connection('server25')->table('machine_list')
            ->where('machine_num', '!=', '')
            ->where('machine_num', '!=', 'N/A')
            ->whereNotNull('machine_num')
            ->whereIn('status', ['Active', 'Active', 'active'])
            ->orderBy('machine_platform', 'asc')
            ->get();

        // dd($machine);

        return Inertia::render('machine/WriteOff', [
            'tableData' => $result['data'],
            'machines' => $machines,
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
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'qty' => 'required|string|max:255',
            'serial_no'    => 'required|string|max:255',
            'description'       => 'required|string|max:255',
            'date_manufactured'    => 'required|string|max:255',
        ]);

        DB::connection('eeportal')->table('write_off_tbl')->insert([
            'qty' => $request->qty,
            'serial_no'    => $request->serial_no,
            'description'       => $request->description,
            'date_manufactured'    => $request->date_manufactured,
            'created_by'      => session('emp_data')['emp_name'] ?? null,
        ]);

        DB::connection('server25')->table('machine_tnr_list')
            ->where('machine_num', $request->description)
            ->where('serial', $request->serial_no)
            ->update([
                'status' => 'Write-Off',
                'updated_by'      => session('emp_data')['emp_name'] ?? null,
            ]);

        return redirect()->back()->with('success', 'Hard Down Machine added successfully.');
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'qty' => 'required',
            'serial_no'    => 'required',
            'description'       => 'required',
            'date_manufactured'    => 'required',
        ]);

        DB::connection('eeportal')->table('write_off_tbl')
            ->where('id', $id)
            ->update([
                'qty' => $request->qty,
                'serial_no'    => $request->serial_no,
                'description'       => $request->description,
                'date_manufactured'    => $request->date_manufactured,
                'updated_by'      => session('emp_data')['emp_name'] ?? null,
            ]);

        return back()->with('success', 'Machine updated successfully.');
    }

    public function delete(Request $request, $id)
    {
        // 1. Find the write-off first
        $writeoff = DB::connection('eeportal')->table('write_off_tbl')->where('id', $id)->first();

        if (!$writeoff) {
            return back()->with('error', 'Write Off not found.');
        }

        // 2. Update the machine status
        DB::connection('server25')->table('machine_tnr_list')
            ->where('machine_num', $writeoff->description) // use machine_num stored in write-off
            ->update([
                'status' => 'Active',
                'updated_by' => session('emp_data')['emp_name'] ?? null,
            ]);

        // 3. Delete the write-off
        DB::connection('eeportal')->table('write_off_tbl')->where('id', $id)->delete();

        return back()->with('success', 'Machine updated successfully.');
    }
}
