import React, { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Method, Row } from "../types";
import { getLalins } from "../services/laporan";

const paymentTypes: (Method | "Keseluruhan" | "E-Tunai-Tunai-Flo")[] = [
  "Tunai",
  "E-Toll",
  "Flo",
  "KTP",
  "Keseluruhan",
  "E-Tunai-Tunai-Flo",
];

const LaporanPerHari: React.FC = () => {
  const [data, setData] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [activeSummary, setActiveSummary] =
    useState<(typeof paymentTypes)[number]>("Keseluruhan");
  const [entriesPerPage, setEntriesPerPage] = useState<number>(5);
  const [page, setPage] = useState<number>(1);
  const [showExport, setShowExport] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getLalins();
        if (res.status && res.data?.rows?.rows) {
          const apiRows = res.data.rows.rows;

          const mapped: Row[] = apiRows.map((r: any) => {
            const total =
              (r.Tunai || 0) +
              (r.eMandiri || 0) +
              (r.eBri || 0) +
              (r.eBni || 0) +
              (r.eBca || 0) +
              (r.eFlo || 0);

            const metode: Method =
              r.Tunai > 0
                ? "Tunai"
                : r.eFlo > 0
                ? "Flo"
                : r.eMandiri + r.eBri + r.eBni + r.eBca > 0
                ? "E-Toll"
                : "KTP";

            const date = new Date(r.Tanggal);
            const tanggal = `${String(date.getDate()).padStart(
              2,
              "0"
            )}-${String(date.getMonth() + 1).padStart(
              2,
              "0"
            )}-${date.getFullYear()}`;

            return {
              id: r.id,
              ruas: String(r.IdCabang),
              gerbang: String(r.IdGerbang),
              gardu: String(r.IdGardu),
              hari: date.toLocaleDateString("id-ID", { weekday: "long" }),
              tanggal,
              metode,
              gol1: r.Tunai || 0,
              gol2: r.eMandiri || 0,
              gol3: r.eBri || 0,
              gol4: r.eBni || 0,
              gol5: r.eBca || 0,
              total,
            };
          });

          setData(mapped);
        } else {
          setData([]);
        }
      } catch (err) {
        console.error(err);
        setData([]);
      }
    };

    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data
      .filter((r) => {
        const matchesSearch =
          q === "" ||
          r.ruas.toLowerCase().includes(q) ||
          r.gerbang.toLowerCase().includes(q) ||
          r.tanggal.toLowerCase().includes(q);
        const matchesDate = tanggal ? r.tanggal === tanggal : true;
        return matchesSearch && matchesDate;
      })
      .filter((r) => {
        if (activeSummary === "Keseluruhan") return true;
        if (activeSummary === "E-Tunai-Tunai-Flo")
          return ["E-Toll", "Tunai", "Flo"].includes(r.metode);
        return r.metode === activeSummary;
      });
  }, [data, search, tanggal, activeSummary]);

  const grouped = useMemo(() => {
    const map = new Map<string, Row[]>();
    filtered.forEach((r) => {
      if (!map.has(r.ruas)) map.set(r.ruas, []);
      map.get(r.ruas)!.push(r);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const totalsPerRuas = useMemo(() => {
    const map = new Map<
      string,
      {
        gol1: number;
        gol2: number;
        gol3: number;
        gol4: number;
        gol5: number;
        total: number;
      }
    >();

    grouped.forEach(([ruas, rows]) => {
      const sum = { gol1: 0, gol2: 0, gol3: 0, gol4: 0, gol5: 0, total: 0 };
      rows.forEach((r) => {
        sum.gol1 += r.gol1;
        sum.gol2 += r.gol2;
        sum.gol3 += r.gol3;
        sum.gol4 += r.gol4;
        sum.gol5 += r.gol5;
        sum.total += r.total;
      });
      map.set(ruas, sum);
    });

    const overall = { gol1: 0, gol2: 0, gol3: 0, gol4: 0, gol5: 0, total: 0 };
    map.forEach((v) => {
      overall.gol1 += v.gol1;
      overall.gol2 += v.gol2;
      overall.gol3 += v.gol3;
      overall.gol4 += v.gol4;
      overall.gol5 += v.gol5;
      overall.total += v.total;
    });

    return { map, overall };
  }, [grouped]);
  const totals = useMemo(() => {
    const byType = {
      Tunai: data
        .filter((d) => d.metode === "Tunai")
        .reduce((a, b) => a + b.total, 0),
      "E-Toll": data
        .filter((d) => d.metode === "E-Toll")
        .reduce((a, b) => a + b.total, 0),
      Flo: data
        .filter((d) => d.metode === "Flo")
        .reduce((a, b) => a + b.total, 0),
      KTP: data
        .filter((d) => d.metode === "KTP")
        .reduce((a, b) => a + b.total, 0),
      Keseluruhan: data.reduce((a, b) => a + b.total, 0),
      "E-Tunai-Tunai-Flo": data
        .filter((d) => ["E-Toll", "Tunai", "Flo"].includes(d.metode))
        .reduce((a, b) => a + b.total, 0),
    } as Record<string, number>;

    return { byType };
  }, [data]);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / entriesPerPage));
  const currentSlice = filtered.slice(
    (page - 1) * entriesPerPage,
    page * entriesPerPage
  );

  const groupedForRender = useMemo(() => {
    const m = new Map<string, Row[]>();
    currentSlice.forEach((r) => {
      if (!m.has(r.ruas)) m.set(r.ruas, []);
      m.get(r.ruas)!.push(r);
    });
    return Array.from(m.entries());
  }, [currentSlice]);

  const exportExcel = () => {
    const wsData = filtered.map((r) => ({
      Ruas: r.ruas,
      Gerbang: r.gerbang,
      Gardu: r.gardu,
      Hari: r.hari,
      Tanggal: r.tanggal,
      Metode: r.metode,
      Gol1: r.gol1,
      Gol2: r.gol2,
      Gol3: r.gol3,
      Gol4: r.gol4,
      Gol5: r.gol5,
      Total: r.total,
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `laporan_${activeSummary}.xlsx`);
  };

  const exportPDF = () => {
    try {
      const doc = new jsPDF("l", "pt", "a4");
      doc.setFontSize(14);
      doc.text("Laporan Lalin Per Hari", 40, 40);

      const head = [
        [
          "Ruas",
          "Gerbang",
          "Gardu",
          "Hari",
          "Tanggal",
          "Metode",
          "Gol 1",
          "Gol 2",
          "Gol 3",
          "Gol 4",
          "Gol 5",
          "Total",
        ],
      ];

      const body = filtered.map((r) => [
        r.ruas,
        r.gerbang,
        r.gardu,
        r.hari,
        r.tanggal,
        r.metode,
        r.gol1.toLocaleString(),
        r.gol2.toLocaleString(),
        r.gol3.toLocaleString(),
        r.gol4.toLocaleString(),
        r.gol5.toLocaleString(),
        r.total.toLocaleString(),
      ]);

      autoTable(doc, {
        head,
        body,
        startY: 60,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [66, 133, 244] },
      });

      doc.save(`laporan_lalin_per_hari.pdf`);
    } catch (error) {
      console.error("Gagal export PDF:", error);
    }
  };

  const totalRuas1 = totalsPerRuas.map.get("1");
  const totalRuas2 = totalsPerRuas.map.get("2");

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="bg-white p-5 rounded-xl shadow-md">
        <h1 className="text-lg font-semibold mb-4 text-gray-700">
          Laporan Lalin Per Hari
        </h1>

        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search All..."
            className="px-3 py-2 border rounded w-60"
          />
          <input
            value={tanggal}
            onChange={(e) => {
              setTanggal(e.target.value);
              setPage(1);
            }}
            placeholder="Tanggal (dd-mm-yyyy)"
            className="px-3 py-2 border rounded w-44"
          />
          <button
            onClick={() => setPage(1)}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Filter
          </button>
          <button
            onClick={() => {
              setSearch("");
              setTanggal("");
              setActiveSummary("Keseluruhan");
              setPage(1);
            }}
            className="px-4 py-2 border rounded"
          >
            Reset
          </button>
          <div className="relative">
            <button
              onClick={() => setShowExport((prev) => !prev)}
              className="px-4 py-2 border rounded bg-gray-100 hover:bg-gray-200"
            >
              Export
            </button>

            {showExport && (
              <div className="absolute right-0 mt-2 w-40 bg-white border rounded shadow-lg z-10">
                <button
                  onClick={() => {
                    exportExcel();
                    setShowExport(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Export ke Excel
                </button>
                <button
                  onClick={() => {
                    exportPDF();
                    setShowExport(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Export ke PDF
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {paymentTypes.map((pt) => {
            const label = pt === "E-Tunai-Tunai-Flo" ? "E-Toll+Tunai+Flo" : pt;
            const value = totals.byType[pt as string] ?? 0;
            const active = activeSummary === pt;
            return (
              <button
                key={pt}
                onClick={() => {
                  setActiveSummary(pt);
                  setPage(1);
                }}
                className={`px-3 py-2 rounded border ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
                title={label}
              >
                <div className="text-xs">{label}</div>
                <div className="font-semibold text-sm">
                  {value.toLocaleString()}
                </div>
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto rounded border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-sm text-gray-700">
              <tr>
                <th className="p-2 border-b">No</th>
                <th className="p-2 border-b">Ruas</th>
                <th className="p-2 border-b">Gerbang</th>
                <th className="p-2 border-b">Gardu</th>
                <th className="p-2 border-b">Hari</th>
                <th className="p-2 border-b">Tanggal</th>
                <th className="p-2 border-b">Metode</th>
                <th className="p-2 border-b text-right">Gol I</th>
                <th className="p-2 border-b text-right">Gol II</th>
                <th className="p-2 border-b text-right">Gol III</th>
                <th className="p-2 border-b text-right">Gol IV</th>
                <th className="p-2 border-b text-right">Gol V</th>
                <th className="p-2 border-b text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {groupedForRender.length === 0 && (
                <tr>
                  <td colSpan={13} className="p-4 text-center text-gray-500">
                    Tidak ada data.
                  </td>
                </tr>
              )}

              {groupedForRender.map(([ruas, rows]) => {
                const ruasTotal = rows.reduce((s, r) => s + r.total, 0);
                return (
                  <React.Fragment key={ruas}>
                    <tr className="bg-gray-50 text-sm">
                      <td className="p-2 border-b font-medium"></td>
                      <td className="p-2 border-b font-medium">{ruas}</td>
                      <td
                        colSpan={10}
                        className="p-2 border-b text-sm text-gray-600"
                      ></td>
                      <td className="p-2 border-b text-right font-medium">
                        {ruasTotal.toLocaleString()}
                      </td>
                    </tr>

                    {rows.map((r, idx) => (
                      <tr key={r.id} className="hover:bg-white">
                        <td className="p-2 border-b">
                          {(page - 1) * entriesPerPage + idx + 1}
                        </td>
                        <td className="p-2 border-b">{r.ruas}</td>
                        <td className="p-2 border-b">{r.gerbang}</td>
                        <td className="p-2 border-b">{r.gardu}</td>
                        <td className="p-2 border-b">{r.hari}</td>
                        <td className="p-2 border-b">{r.tanggal}</td>
                        <td className="p-2 border-b">{r.metode}</td>
                        <td className="p-2 border-b text-right">
                          {r.gol1.toLocaleString()}
                        </td>
                        <td className="p-2 border-b text-right">
                          {r.gol2.toLocaleString()}
                        </td>
                        <td className="p-2 border-b text-right">
                          {r.gol3.toLocaleString()}
                        </td>
                        <td className="p-2 border-b text-right">
                          {r.gol4.toLocaleString()}
                        </td>
                        <td className="p-2 border-b text-right">
                          {r.gol5.toLocaleString()}
                        </td>
                        <td className="p-2 border-b text-right font-semibold">
                          {r.total.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>

            {Array.from(totalsPerRuas.map.entries()).map(([ruas, sum]) => (
              <tr key={ruas} className="bg-gray-200 font-semibold">
                <td colSpan={7} className="p-2 text-right">
                  Total Lalin {ruas}
                </td>
                <td className="p-2 text-right">{sum.gol1.toLocaleString()}</td>
                <td className="p-2 text-right">{sum.gol2.toLocaleString()}</td>
                <td className="p-2 text-right">{sum.gol3.toLocaleString()}</td>
                <td className="p-2 text-right">{sum.gol4.toLocaleString()}</td>
                <td className="p-2 text-right">{sum.gol5.toLocaleString()}</td>
                <td className="p-2 text-right">{sum.total.toLocaleString()}</td>
              </tr>
            ))}

            {totalRuas1 && (
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={7} className="p-2 text-right">
                  Total Lalin Ruas 1
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.gol1.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.gol2.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.gol3.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.gol4.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.gol5.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas1.total.toLocaleString()}
                </td>
              </tr>
            )}

            {totalRuas2 && (
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={7} className="p-2 text-right">
                  Total Lalin Ruas 2
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.gol1.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.gol2.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.gol3.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.gol4.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.gol5.toLocaleString()}
                </td>
                <td className="p-2 text-right">
                  {totalRuas2.total.toLocaleString()}
                </td>
              </tr>
            )}

            {/* overall total */}
            <tr className="bg-gray-300 font-bold">
              <td colSpan={7} className="p-2 text-right">
                Total Lalin Keseluruhan
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.gol1.toLocaleString()}
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.gol2.toLocaleString()}
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.gol3.toLocaleString()}
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.gol4.toLocaleString()}
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.gol5.toLocaleString()}
              </td>
              <td className="p-2 text-right">
                {totalsPerRuas.overall.total.toLocaleString()}
              </td>
            </tr>
          </table>
        </div>

        <div className="flex items-center justify-between gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            Show
            <select
              value={entriesPerPage}
              onChange={(e) => {
                setEntriesPerPage(Number(e.target.value));
                setPage(1);
              }}
              className="ml-2 border px-2 py-1 rounded"
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            entries
          </div>

          <div className="flex items-center justify-between gap-4 mt-4">
            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (num) => (
                  <button
                    key={num}
                    onClick={() => setPage(num)}
                    className={`px-3 py-1 border rounded ${
                      page === num ? "bg-blue-600 text-white" : "bg-white"
                    }`}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaporanPerHari;
