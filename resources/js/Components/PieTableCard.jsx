import { Pie } from "react-chartjs-2";

export default function PieTableCard({
    title,
    data,        // array of objects
    labelKey,    // column name (ex: 'machine_platform', 'age_range')
    valueKey,    // column name (ex: 'total')
}) {

    const total = data.reduce((sum, item) => sum + item[valueKey], 0);

    const chartData = {
    labels: data.map(item => item[labelKey]),
    datasets: [
        {
            data: data.map(item => item[valueKey]),
            backgroundColor: data.map((_, i) =>
                `hsl(${i * 55}, 70%, 50%)`
            ),
            borderWidth: 1,
        },
    ],
};

    const options = {
    plugins: {
        datalabels: {
            color: "#fff",
            formatter: (value) => {
                const percentage = (value / total) * 100;
                return percentage.toFixed(1) + "%"; // ✅ percentage
            },
            font: {
                weight: "bold",
                size: 12,
            },
        },
        tooltip: {
            callbacks: {
                label: function (context) {
                    const value = context.raw;
                    const percentage = (value / total) * 100;
                    return `${value} (${percentage.toFixed(1)}%)`;
                },
            },
        },
        legend: {
            position: "bottom",
        },
    },
};


   return (
    <div className="p-4 bg-white rounded-lg shadow mb-6">
        
        <h2 className="text-lg font-semibold mb-4 text-gray-700">
            {title}
        </h2>

        {/* 🔹 Pie Chart */}
        <div className="flex justify-center mb-6">
            <div className="w-full md:w-1/2">
                <Pie data={chartData} options={options} />
            </div>
        </div>

        {/* 🔹 Table */}
        <table className="w-full border text-sm">
            <thead className="bg-gray-100">
                <tr>
                    <th className="border px-3 py-2 text-left">
                        {labelKey}
                    </th>
                    <th className="border px-3 py-2 text-right">
                        Count
                    </th>
                    
                </tr>
            </thead>
            <tbody>
                {data.map((item, index) => (
                    <tr key={index}>
                        <td className="border px-3 py-2">
                            {item[labelKey]}
                        </td>
                        <td className="border px-3 py-2 text-right">
                            {item[valueKey]}
                        </td>
                        
                    </tr>
                ))}
            </tbody>
            {/* 🔥 TOTAL ROW */}
    <tfoot>
        <tr className="bg-gray-200 font-bold">
            <td className="border px-3 py-2">TOTAL</td>
            <td className="border px-3 py-2 text-right">
                {total}
            </td>
        </tr>
    </tfoot>
        </table>

    </div>
);
}