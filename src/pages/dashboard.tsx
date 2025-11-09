import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title,
  ChartData,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { Lalin } from "../types";
import { getLalins } from "../services/dashboard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title
);

const Dashboard: React.FC = () => {
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");

  const [paymentData, setPaymentData] = useState<
    ChartData<"bar", number[], string>
  >({ labels: [], datasets: [] });
  const [gateData, setGateData] = useState<ChartData<"bar", number[], string>>({
    labels: [],
    datasets: [],
  });
  const [shiftData, setShiftData] = useState<
    ChartData<"doughnut", number[], string>
  >({ labels: [], datasets: [] });
  const [ruasData, setRuasData] = useState<
    ChartData<"doughnut", number[], string>
  >({ labels: [], datasets: [] });

  const [totalShift, setTotalShift] = useState(0);
  const [totalRuas, setTotalRuas] = useState(0);
  const [shiftCounts, setShiftCounts] = useState<number[]>([0, 0, 0]);
  const [ruasCounts, setRuasCounts] = useState<number[]>([0, 0, 0]);

  const fetchData = async () => {
    const rows = await getLalins(date, search);

    const paymentLabels = [
      "eBca",
      "eBri",
      "eBni",
      "eDKI",
      "eMandiri",
      "eFlo",
      "KTP",
    ];
    const paymentValues = paymentLabels.map((label) =>
      rows.reduce((sum, item) => sum + (item[label] || 0), 0)
    );

    setPaymentData({
      labels: paymentLabels,
      datasets: [
        {
          label: "Jumlah Lalin",
          data: paymentValues,
          backgroundColor: "rgba(37, 99, 235, 0.6)",
          borderRadius: 6,
        },
      ],
    });
    const gateMap: Record<string, number> = {};
    rows.forEach((item: Lalin) => {
      const gateName = `Gerbang ${item.IdGerbang}`;
      const totalPerRow = paymentLabels.reduce(
        (sum, key) => sum + (item[key] || 0),
        0
      );
      gateMap[gateName] = (gateMap[gateName] || 0) + totalPerRow;
    });
    const gateLabels = Object.keys(gateMap);
    const gateValues = Object.values(gateMap);
    setGateData({
      labels: gateLabels,
      datasets: [
        {
          label: "Jumlah Lalin",
          data: gateValues,
          backgroundColor: "rgba(16, 185, 129, 0.6)",
          borderRadius: 6,
        },
      ],
    });
    const shiftMap: Record<string, number> = {};
    rows.forEach((item: Lalin) => {
      const shiftKey = item.Shift.toString();
      const totalPerRow = paymentLabels.reduce(
        (sum, key) => sum + (item[key] || 0),
        0
      );
      shiftMap[shiftKey] = (shiftMap[shiftKey] || 0) + totalPerRow;
    });
    const shiftLabels = ["Shift 1", "Shift 2", "Shift 3"];
    const shiftValues = shiftLabels.map(
      (_, idx) => shiftMap[(idx + 1).toString()] || 0
    );
    setShiftData({
      labels: shiftLabels,
      datasets: [
        {
          data: shiftValues,
          backgroundColor: [
            "rgba(59,130,246,0.8)",
            "rgba(16,185,129,0.8)",
            "rgba(251,191,36,0.8)",
          ],
        },
      ],
    });
    setTotalShift(shiftValues.reduce((a, b) => a + b, 0));
    setShiftCounts(shiftValues);

    const ruasMap: Record<string, number> = {};
    rows.forEach((item: Lalin) => {
      const cabangName = `Ruas ${item.IdCabang}`;
      const totalPerRow = paymentLabels.reduce(
        (sum, key) => sum + (item[key] || 0),
        0
      );
      ruasMap[cabangName] = (ruasMap[cabangName] || 0) + totalPerRow;
    });
    const ruasLabels = ["Ruas 1", "Ruas 2", "Ruas 3"];
    const ruasValues = ruasLabels.map(
      (_, idx) => ruasMap[(idx + 1).toString()] || 0
    );
    setRuasData({
      labels: ruasLabels,
      datasets: [
        {
          data: ruasValues,
          backgroundColor: [
            "rgba(99,102,241,0.8)",
            "rgba(236,72,153,0.8)",
            "rgba(52,211,153,0.8)",
          ],
        },
      ],
    });
    setTotalRuas(ruasValues.reduce((a, b) => a + b, 0));
    setRuasCounts(ruasValues);
  };

  useEffect(() => {
    fetchData();
  }, [date, search]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-700">Dashboard</h1>
      </div>

      <div className="flex items-center gap-4 bg-white shadow-md rounded-lg p-4">
        <input
          type="text"
          placeholder="Search All..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 w-1/3"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={fetchData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Filter
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">
            Jumlah Lalin per Metode Pembayaran
          </h2>
          <Bar data={paymentData} />
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">
            Jumlah Lalin per Gerbang
          </h2>
          <Bar data={gateData} />
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">
            Presentase Lalin per Shift
          </h2>
          <Doughnut
            data={shiftData}
            options={{
              plugins: {
                tooltip: {
                  callbacks: {
                    label: (ctx: any) => {
                      const total = ctx.dataset.data.reduce(
                        (a: number, b: number) => a + b,
                        0
                      );
                      const value = ctx.raw;
                      const percent = total
                        ? ((value / total) * 100).toFixed(1)
                        : "0";
                      return `${value} (${percent}%)`;
                    },
                  },
                },
              },
            }}
          />
          <p className="text-center mt-2 font-semibold">
            Total Lalin: {totalShift}
          </p>
          <p className="text-center mt-1">
            Shift 1: {shiftCounts[0]} | Shift 2: {shiftCounts[1]} | Shift 3:{" "}
            {shiftCounts[2]}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">
            Presentase Lalin per Ruas
          </h2>
          <Doughnut
            data={ruasData}
            options={{
              plugins: {
                tooltip: {
                  callbacks: {
                    label: (ctx: any) => {
                      const total = ctx.dataset.data.reduce(
                        (a: number, b: number) => a + b,
                        0
                      );
                      const value = ctx.raw;
                      const percent = total
                        ? ((value / total) * 100).toFixed(1)
                        : "0";
                      return `${value} (${percent}%)`;
                    },
                  },
                },
              },
            }}
          />
          <p className="text-center mt-2 font-semibold">
            Total Lalin: {totalRuas}
          </p>
          <p className="text-center mt-1">
            Ruas 1: {ruasCounts[0]} | Ruas 2: {ruasCounts[1]} | Ruas 3:{" "}
            {ruasCounts[2]}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
