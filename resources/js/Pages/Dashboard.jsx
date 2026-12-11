import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { useState } from "react";
import axios from "axios";
import {
    CheckCircle,
    XCircle,
    BadgeCheck,
    AlertCircle,
    NotebookTabs,
    FolderDot,
    Crown,
    CircleOff,
    FileBadge,
    Transgender,
} from "lucide-react";
// Charts
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

// Reusable Component
import PieTableCard from "@/Components/PieTableCard";
import MultiPieTableCard from "@/Components/MultiPieTableCard";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

export default function Dashboard({
    totalMachines,
    consignedMachines,
    ownedMachines,
    statuses,
    tnrPerPlatform = [],
    tnrByAge = [],
    tnrPlatformAge1to5 = [],
    tnrPerPlatformAge6to10 = [],
    tnrPerPlatformAge11to15 = [],
    tnrPerPlatformAge16Plus = [],
    tnrTableData,
    gravityPie = [],
    turretPie = [],
    trayPie = [],
    gravityPieData = [],
    tnrGravityTable = [],
    tnrTurretTable = [],
    tnrTrayTable = [],
    writeoffMachines,
    transferedMachines,
    tableData,
    tableFilters,
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [search, setSearch] = useState("");
    const [modalData, setModalData] = useState([]); // ✅ ADD THIS

    // 2️⃣ Search
    const searchedData = search
        ? modalData.filter((item) => {
              const keyword = search.toLowerCase();
              return Object.values(item).some((val) =>
                  val?.toString().toLowerCase().includes(keyword),
              );
          })
        : modalData;

    const statusConfig = {
        active: {
            bg: "bg-green-200",
            border: "border-green-400",
            icon: CheckCircle,
        },
        "in-active": {
            bg: "bg-red-200",
            border: "border-red-400",
            icon: XCircle,
        },
        "for qualification": {
            bg: "bg-indigo-200",
            border: "border-indigo-400",
            icon: FileBadge,
        },
        default: {
            bg: "bg-gray-200",
            border: "border-gray-400",
            icon: AlertCircle,
        },
    };

    const modalConfig =
        statusConfig[selectedStatus?.toLowerCase()] || statusConfig.default;

    const ModalIcon = modalConfig.icon;

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <h1 className="text-2xl font-bold mb-4 animate-pulse">
                <i className="fa-solid fa-chart-pie mr-1"></i>
                Dashboard Summary
            </h1>

            {/* 🔹 Summary Cards */}
            <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 mb-6`}>
                {/* Total Machines */}
                <div className="p-4 bg-cyan-200 rounded-lg shadow text-gray-700 border-2 border-cyan-400">
                    <h2 className="text-lg font-semibold">
                        <NotebookTabs />
                        Total
                    </h2>
                    <p className="text-3xl font-bold flex justify-end">
                        {totalMachines}
                    </p>
                </div>

                {/* Dynamic Status Cards */}
                {statuses
                    .filter((s) => {
                        const label = (s.label ?? "").toLowerCase();
                        return (
                            label !== "write-off" &&
                            label !== "transferred machine"
                        );
                    })
                    .map((status) => {
                        const key = status.label.toLowerCase();
                        const config =
                            statusConfig[key] || statusConfig.default;
                        const Icon = config.icon;

                        return (
                            <div
                                key={status.label}
                                onClick={async () => {
                                    setSelectedStatus(status.label);
                                    setIsModalOpen(true);

                                    const res = await axios.get(
                                        "/machines-by-status",
                                        {
                                            params: { status: status.label },
                                        },
                                    );

                                    setModalData(res.data);
                                }}
                                className={`p-4 ${config.bg} ${config.border} border-2 rounded-xl shadow cursor-pointer hover:scale-105 transition flex justify-between items-center`}
                            >
                                <div className="flex items-center gap-2">
                                    <Icon className="w-5 h-5" />
                                    <h2 className="text-lg font-semibold">
                                        {status.label}
                                    </h2>
                                </div>

                                <p className="text-3xl font-bold">
                                    {status.count}
                                </p>
                            </div>
                        );
                    })}

                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg w-[90%] max-w-6xl p-6">
                            <div
                                className={`flex justify-between items-center mb-4 p-4 rounded-lg ${modalConfig.bg}`}
                            >
                                <div className="flex items-center gap-2">
                                    <ModalIcon className="w-5 h-5" />
                                    <h2 className="text-xl font-bold">
                                        {selectedStatus} Machines
                                    </h2>
                                </div>

                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-red-500 font-bold text-xl hover:scale-110 transition"
                                >
                                    ✕
                                </button>
                            </div>
                            <div>
                                {/* 🔍 Search */}
                                <input
                                    type="text"
                                    placeholder="🔍 Search machine..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="mb-4 w-full border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                                />

                                {/* 📊 Table */}
                                <div className="overflow-auto max-h-[500px] border rounded">
                                    <table className="min-w-full text-sm text-left">
                                        {/* Header */}
                                        <thead className="bg-gray-100 sticky top-0 text-xs uppercase tracking-wider">
                                            <tr className="border-b hover:bg-gray-50 transition">
                                                <th className="p-2">
                                                    Machine ID
                                                </th>
                                                <th className="p-2">
                                                    Feed Type
                                                </th>
                                                <th className="p-2">
                                                    Manufacturer
                                                </th>
                                                <th className="p-2">
                                                    Platform
                                                </th>
                                                <th className="p-2">PMNT.</th>
                                                <th className="p-2">Model</th>
                                                <th className="p-2">
                                                    Location
                                                </th>
                                                <th className="p-2">Owner</th>
                                                <th className="p-2">Serial</th>
                                                <th className="p-2">Status</th>
                                                <th className="p-2">
                                                    Ownership
                                                </th>
                                            </tr>
                                        </thead>

                                        {/* Body */}
                                        <tbody>
                                            {searchedData.length > 0 ? (
                                                searchedData.map((item) => (
                                                    <tr
                                                        key={item.machine_num}
                                                        className="border-b hover:bg-gray-50 transition"
                                                    >
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.machine_num}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {
                                                                item.machine_feed_type
                                                            }
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {
                                                                item.machine_manufacturer
                                                            }
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {
                                                                item.machine_platform
                                                            }
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.pmnt_no}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.model}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.location}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.factory}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.serial}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.status}
                                                        </td>
                                                        <td className="p-2 whitespace-nowrap">
                                                            {item.ownership}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan="12"
                                                        className="text-center p-4"
                                                    >
                                                        No data found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Consigned */}
                <div className="p-4 bg-sky-200 rounded-lg shadow text-gray-700 border-2 border-sky-400">
                    <h2 className="text-lg font-semibold">
                        <FolderDot /> Consigned
                    </h2>
                    <p className="text-3xl font-bold flex justify-end">
                        {consignedMachines}
                    </p>
                </div>

                {/* Owned */}
                <div className="p-4 bg-emerald-200 rounded-lg shadow text-gray-700 border-2 border-emerald-500">
                    <h2 className="text-lg font-semibold">
                        <Crown /> TSPI Owned
                    </h2>
                    <p className="text-3xl font-bold flex justify-end">
                        {ownedMachines}
                    </p>
                </div>

                {/* Transfered Machines */}
                <div className="p-4 bg-violet-200 rounded-lg shadow text-gray-700 border-2 border-violet-400">
                    <h2 className="text-lg font-semibold">
                        <Transgender /> Transfered Machines
                    </h2>
                    <p className="text-3xl font-bold flex justify-end">
                        {transferedMachines}
                    </p>
                </div>

                {/* Write-Off */}
                <div className="p-4 bg-orange-200 rounded-lg shadow text-gray-700 border-2 border-orange-400">
                    <h2 className="text-lg font-semibold">
                        <CircleOff /> Write-Off
                    </h2>
                    <p className="text-3xl font-bold flex justify-end">
                        {writeoffMachines}
                    </p>
                </div>

                {/* Dynamic Status Cards
  {statuses
   .filter((status) => status.label.toLowerCase() !== 'in-active' && status.label.toLowerCase() !== 'active' && status.label.toLowerCase() !== 'for qualification')
   .map((status) => {
    let bgColor = 'bg-pink-200'; // default
    let borderColor = 'border-gray-400'; // default border

    switch (status.label.toLowerCase()) {
      case 'write-off':
        bgColor = 'bg-orange-200';
        borderColor = 'border-orange-400';
        break;
      default:
        bgColor = 'bg-gray-200';
        borderColor = 'border-gray-400';
    }

    return (
      <div
        key={status.label}
        className={`p-4 ${bgColor} rounded-lg shadow text-gray-700 border-2 ${borderColor}`}
      >
        <h2 className="text-lg font-semibold">{status.label}</h2>
        <p className="text-3xl font-bold flex justify-end">
          {status.count}
        </p>
      </div>
    );
  })} */}
            </div>

            {/* 🔹 Charts Section */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                    {/* ✅ TNR per Platform */}
                    <PieTableCard
                        title="TNR Machine per Platform"
                        data={tnrPerPlatform}
                        labelKey="machine_platform"
                        valueKey="total"
                    />
                </div>
                <div>
                    {/* ✅ TNR by Age */}
                    <PieTableCard
                        title="TNR Machine by Age"
                        data={tnrByAge}
                        labelKey="age_range"
                        valueKey="total"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                    {/* ✅ TNR per Platform */}
                    <PieTableCard
                        title="TnR Machine by Platform Age 1 to 5 Years"
                        data={tnrPlatformAge1to5}
                        labelKey="machine_platform"
                        valueKey="total"
                    />
                </div>
                <div>
                    {/* ✅ TNR by Age */}
                    <PieTableCard
                        title="TnR Machine by Platform Age 6 to 10 Years"
                        data={tnrPerPlatformAge6to10}
                        labelKey="machine_platform"
                        valueKey="total"
                    />
                </div>
                <div>
                    {/* ✅ TNR per Platform */}
                    <PieTableCard
                        title="TnR Machine by Platform Age 11 to 15 Years"
                        data={tnrPerPlatformAge11to15}
                        labelKey="machine_platform"
                        valueKey="total"
                    />
                </div>
                <div>
                    {/* ✅ TNR by Age */}
                    <PieTableCard
                        title="TnR Machine by Platform Age 16+ Years"
                        data={tnrPerPlatformAge16Plus}
                        labelKey="machine_platform"
                        valueKey="total"
                    />
                </div>
            </div>
            <div>
                <MultiPieTableCard
                    title="TNR by Platform and Age"
                    pies={[
                        {
                            label: "Gravity",
                            data: gravityPie,
                            labelKey: "age",
                            valueKey: "total",
                        },
                        {
                            label: "Turret",
                            data: turretPie,
                            labelKey: "age",
                            valueKey: "total",
                        },
                        {
                            label: "Tray",
                            data: trayPie,
                            labelKey: "age",
                            valueKey: "total",
                        },
                    ]}
                    table={{
                        columns: [
                            { key: "age", label: "Age" },
                            {
                                key: "gravity",
                                label: "Gravity",
                                align: "right",
                            },
                            { key: "turret", label: "Turret", align: "right" },
                            { key: "tray", label: "Tray", align: "right" },
                        ],
                        data: (() => {
                            const total = tnrTableData.reduce(
                                (acc, r) => ({
                                    gravity: acc.gravity + r.gravity,
                                    turret: acc.turret + r.turret,
                                    tray: acc.tray + r.tray,
                                }),
                                { gravity: 0, turret: 0, tray: 0 },
                            );

                            return [
                                ...tnrTableData,
                                {
                                    age: "TOTAL",
                                    ...total,
                                    isTotal: true, // 👈 important
                                },
                            ];
                        })(),
                    }}
                />
            </div>

            {/* Gravity model */}
            <div className="p-4 bg-white rounded-lg shadow">
                {/* 🔹 TITLE */}
                <h2 className="text-lg font-semibold mb-4 text-gray-700">
                    TNR Gravity Model Analysis
                </h2>

                {/* 🔹 PIE PER AGE */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-6">
                    {["1-5", "6-10", "11-15", "16+"].map((age, idx) => {
                        // build pie data per age
                        const labels = tnrGravityTable.map((row) => row.model);
                        const values = tnrGravityTable.map((row) => row[age]);

                        return (
                            <div key={idx} className="flex justify-center">
                                <div className="w-full md:w-[400px]">
                                    <h3 className="text-sm font-semibold text-center mb-2">
                                        Age {age}
                                    </h3>

                                    <Pie
                                        data={{
                                            labels: labels,
                                            datasets: [
                                                {
                                                    data: values,
                                                    backgroundColor: labels.map(
                                                        (_, i) =>
                                                            `hsl(${i * 40}, 70%, 50%)`,
                                                    ),
                                                },
                                            ],
                                        }}
                                        options={{
                                            plugins: {
                                                datalabels: {
                                                    color: "#fff",
                                                    formatter: (value, ctx) => {
                                                        const total =
                                                            ctx.chart.data.datasets[0].data.reduce(
                                                                (a, b) => a + b,
                                                                0,
                                                            );
                                                        return total
                                                            ? (
                                                                  (value /
                                                                      total) *
                                                                  100
                                                              ).toFixed(1) + "%"
                                                            : "0%";
                                                    },
                                                },
                                                legend: { position: "bottom" },
                                            },
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 🔹 TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full border text-sm">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="border px-3 py-2 text-left">
                                    EQPT MODEL
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    Overall Total
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    1-5
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    6-10
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    11-15
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    16+
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {tnrGravityTable.map((row, index) => (
                                <tr key={index}>
                                    <td className="border px-3 py-2">
                                        {row.model}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row.overall_total}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["1-5"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["6-10"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["11-15"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["16+"]}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                        {/* 🔥 TOTAL ROW */}
                        <tfoot>
                            <tr className="bg-gray-200 font-bold">
                                <td className="border px-3 py-2">TOTAL</td>
                                <td className="border px-3 py-2 text-right">
                                    {tnrGravityTable.reduce(
                                        (sum, r) => sum + r.overall_total,
                                        0,
                                    )}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Turret model */}
            <div className="p-4 bg-white rounded-lg shadow">
                {/* 🔹 TITLE */}
                <h2 className="text-lg font-semibold mb-4 text-gray-700">
                    TNR Turret Model Analysis
                </h2>

                {/* 🔹 PIE PER AGE */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-6">
                    {["1-5", "6-10", "11-15", "16+"].map((age, idx) => {
                        // build pie data per age
                        const labels = tnrTurretTable.map((row) => row.model);
                        const values = tnrTurretTable.map((row) => row[age]);

                        return (
                            <div key={idx} className="flex justify-center">
                                <div className="w-full md:w-[400px]">
                                    <h3 className="text-sm font-semibold text-center mb-2">
                                        Age {age}
                                    </h3>

                                    <Pie
                                        data={{
                                            labels: labels,
                                            datasets: [
                                                {
                                                    data: values,
                                                    backgroundColor: labels.map(
                                                        (_, i) =>
                                                            `hsl(${i * 40}, 70%, 50%)`,
                                                    ),
                                                },
                                            ],
                                        }}
                                        options={{
                                            plugins: {
                                                datalabels: {
                                                    color: "#fff",
                                                    formatter: (value, ctx) => {
                                                        const total =
                                                            ctx.chart.data.datasets[0].data.reduce(
                                                                (a, b) => a + b,
                                                                0,
                                                            );
                                                        return total
                                                            ? (
                                                                  (value /
                                                                      total) *
                                                                  100
                                                              ).toFixed(1) + "%"
                                                            : "0%";
                                                    },
                                                },
                                                legend: { position: "bottom" },
                                            },
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 🔹 TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full border text-sm">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="border px-3 py-2 text-left">
                                    EQPT MODEL
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    Overall Total
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    1-5
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    6-10
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    11-15
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    16+
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {tnrTurretTable.map((row, index) => (
                                <tr key={index}>
                                    <td className="border px-3 py-2">
                                        {row.model}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row.overall_total}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["1-5"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["6-10"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["11-15"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["16+"]}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                        {/* 🔥 TOTAL ROW */}
                        <tfoot>
                            <tr className="bg-gray-200 font-bold">
                                <td className="border px-3 py-2">TOTAL</td>
                                <td className="border px-3 py-2 text-right">
                                    {tnrTurretTable.reduce(
                                        (sum, r) => sum + r.overall_total,
                                        0,
                                    )}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Tray model */}
            <div className="p-4 bg-white rounded-lg shadow">
                {/* 🔹 TITLE */}
                <h2 className="text-lg font-semibold mb-4 text-gray-700">
                    TNR Tray Model Analysis
                </h2>

                {/* 🔹 PIE PER AGE */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-6">
                    {["1-5", "6-10", "11-15", "16+"].map((age, idx) => {
                        // build pie data per age
                        const labels = tnrTrayTable.map((row) => row.model);
                        const values = tnrTrayTable.map((row) => row[age]);

                        return (
                            <div key={idx} className="flex justify-center">
                                <div className="w-full md:w-[400px]">
                                    <h3 className="text-sm font-semibold text-center mb-2">
                                        Age {age}
                                    </h3>

                                    <Pie
                                        data={{
                                            labels: labels,
                                            datasets: [
                                                {
                                                    data: values,
                                                    backgroundColor: labels.map(
                                                        (_, i) =>
                                                            `hsl(${i * 40}, 70%, 50%)`,
                                                    ),
                                                },
                                            ],
                                        }}
                                        options={{
                                            plugins: {
                                                datalabels: {
                                                    color: "#fff",
                                                    formatter: (value, ctx) => {
                                                        const total =
                                                            ctx.chart.data.datasets[0].data.reduce(
                                                                (a, b) => a + b,
                                                                0,
                                                            );
                                                        return total
                                                            ? (
                                                                  (value /
                                                                      total) *
                                                                  100
                                                              ).toFixed(1) + "%"
                                                            : "0%";
                                                    },
                                                },
                                                legend: { position: "bottom" },
                                            },
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 🔹 TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full border text-sm">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="border px-3 py-2 text-left">
                                    EQPT MODEL
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    Overall Total
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    1-5
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    6-10
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    11-15
                                </th>
                                <th className="border px-3 py-2 text-right">
                                    16+
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {tnrTrayTable.map((row, index) => (
                                <tr key={index}>
                                    <td className="border px-3 py-2">
                                        {row.model}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row.overall_total}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["1-5"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["6-10"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["11-15"]}
                                    </td>
                                    <td className="border px-3 py-2 text-right">
                                        {row["16+"]}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                        {/* 🔥 TOTAL ROW */}
                        <tfoot>
                            <tr className="bg-gray-200 font-bold">
                                <td className="border px-3 py-2">TOTAL</td>
                                <td className="border px-3 py-2 text-right">
                                    {tnrTrayTable.reduce(
                                        (sum, r) => sum + r.overall_total,
                                        0,
                                    )}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
