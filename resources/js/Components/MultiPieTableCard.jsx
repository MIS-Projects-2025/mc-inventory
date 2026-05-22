import { Pie } from "react-chartjs-2";

export default function MultiPieTableCard({
  title,
  pies = [],      // array of { label: string, data: array of objects, labelKey, valueKey }
  table = null,   // { columns: [{ key, label }], data: [] }
}) {
  return (
    <div className="p-4 bg-white rounded-lg shadow mb-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">{title}</h2>

      {/* 🔹 Multiple Pie Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {pies.map((pie, index) => {
          const total = pie.data.reduce((sum, item) => sum + item[pie.valueKey], 0);
          const chartData = {
            labels: pie.data.map((item) => item[pie.labelKey]),
            datasets: [
              {
                data: pie.data.map((item) => item[pie.valueKey]),
                backgroundColor: pie.data.map((_, i) => `hsl(${i * 50}, 70%, 50%)`),
                borderWidth: 1,
              },
            ],
          };
          const options = {
            plugins: {
              datalabels: {
                color: "#fff",
                formatter: (value) => (total ? ((value / total) * 100).toFixed(1) + "%" : "0%"),
                font: { weight: "bold", size: 12 },
              },
              legend: { position: "bottom" },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    const value = context.raw;
                    const percentage = total ? ((value / total) * 100).toFixed(1) : "0";
                    return `${value} (${percentage}%)`;
                  },
                },
              },
            },
          };

          return (
            <div key={index} className="w-full md:w-full flex justify-center">
              <div className="w-full md:w-1/2">
                <h3 className="text-md font-semibold mb-2 text-gray-600">{pie.label}</h3>
                <Pie data={chartData} options={options} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 🔹 Table */}
      {table && table.data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                {table.columns.map((col, i) => (
                  <th key={i} className="border px-3 py-2 text-left">{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.data.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {table.columns.map((col, colIndex) => (
                    <td key={colIndex} className={`border px-3 py-2 ${col.align === "right" ? "text-right" : "text-left"}`}>
                      {row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}