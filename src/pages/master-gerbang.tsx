import React, { useState, useEffect } from "react";
import { Gerbang } from "../types";
import {
  fetchGerbangs,
  addGerbang,
  editGerbang,
  deleteGerbang,
} from "../services/master-gerbang";

const MasterGerbang: React.FC = () => {
  const [data, setData] = useState<Gerbang[]>([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newGerbang, setNewGerbang] = useState<Gerbang>({
    id: 0,
    kode: "",
    nama: "",
    ruas: "",
    lokasi: "",
    status: "Aktif",
  });
  const [selectedGerbang, setSelectedGerbang] = useState<Gerbang | null>(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const getData = async () => {
      try {
        const result = await fetchGerbangs(token || undefined);
        setData(result);
      } catch (err) {
        console.error("Gagal ambil data gerbang:", err);
      }
    };
    getData();
  }, [token]);

  const filteredData = data.filter(
    (item) =>
      item.nama.toLowerCase().includes(search.toLowerCase()) ||
      item.kode.toLowerCase().includes(search.toLowerCase()) ||
      item.ruas.toString().toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const added = await addGerbang(newGerbang, token || undefined);
      setData([...data, added]);
      setShowAddModal(false);
      setNewGerbang({
        id: 0,
        kode: "",
        nama: "",
        ruas: "",
        lokasi: "",
        status: "Aktif",
      });
    } catch (err: any) {
      console.error("Gagal tambah gerbang:", err);
      alert(
        "Gagal menambahkan data. Pastikan IdCabang berupa angka dan NamaCabang tidak kosong."
      );
    }
  };

  const handleView = (gerbang: Gerbang) => {
    setSelectedGerbang(gerbang);
    setShowViewModal(true);
  };

  const handleEdit = (gerbang: Gerbang) => {
    setSelectedGerbang(gerbang);
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGerbang) return;
    try {
      const updated = await editGerbang(selectedGerbang, token || undefined);
      setData(data.map((g) => (g.id === updated.id ? updated : g)));
      setShowEditModal(false);
    } catch (err: any) {
      console.error("Gagal edit gerbang:", err);
    }
  };

  const handleDelete = (gerbang: Gerbang) => {
    setSelectedGerbang(gerbang);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedGerbang) return;
    try {
      await deleteGerbang(selectedGerbang, token || undefined);
      setData(data.filter((g) => g.id !== selectedGerbang.id));
      setShowDeleteModal(false);
    } catch (err: any) {
      console.error("Gagal hapus gerbang:", err);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header + Add Button */}
      <div className="bg-white p-5 rounded-xl shadow-md mb-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-700">
            Master Data Gerbang
          </h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
          >
            + Tambah Gerbang
          </button>
        </div>
        <input
          type="text"
          placeholder="Search nama, kode, atau ruas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md px-4 py-2 w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-400 mb-4"
        />
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="p-3">No</th>
                <th className="p-3">Kode Gerbang</th>
                <th className="p-3">Nama Gerbang</th>
                <th className="p-3">Ruas Tol</th>
                <th className="p-3">Lokasi</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="p-3">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-3 font-medium text-gray-700">
                      {item.kode}
                    </td>
                    <td className="p-3">{item.nama}</td>
                    <td className="p-3">{item.ruas}</td>
                    <td className="p-3">{item.lokasi}</td>
                    <td>
                      <span
                        className={`px-2 py-1 text-sm rounded ${
                          item.status === "Aktif"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3 text-center space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleView(item)}
                        className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600 text-sm"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    Tidak ada data ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-4">
          <p className="text-sm text-gray-500">
            Menampilkan {paginatedData.length} dari {filteredData.length} data
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-2 text-gray-700">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[500px] p-6">
            <h2 className="text-center text-lg font-semibold mb-6 text-gray-700">
              Tambah Gerbang
            </h2>
            <form onSubmit={handleAddSubmit}>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-600">
                    Ruas* (IdCabang)
                  </label>
                  <input
                    type="number"
                    className="border w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newGerbang.ruas}
                    onChange={(e) =>
                      setNewGerbang({ ...newGerbang, ruas: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-600">
                    Gerbang* (NamaGerbang)
                  </label>
                  <input
                    type="text"
                    className="border w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newGerbang.nama}
                    onChange={(e) =>
                      setNewGerbang({ ...newGerbang, nama: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-600">
                    Lokasi* (NamaCabang)
                  </label>
                  <input
                    type="text"
                    className="border w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newGerbang.lokasi}
                    onChange={(e) =>
                      setNewGerbang({ ...newGerbang, lokasi: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="border border-gray-400 text-gray-700 px-5 py-2 rounded-md hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-gray-800 text-white px-5 py-2 rounded-md hover:bg-gray-900"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && selectedGerbang && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[400px] p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 text-center">
              Detail Gerbang
            </h2>
            <div className="space-y-2 text-gray-700">
              <p>
                <strong>ID:</strong> {selectedGerbang.id}
              </p>
              <p>
                <strong>Kode:</strong> {selectedGerbang.kode}
              </p>
              <p>
                <strong>Nama:</strong> {selectedGerbang.nama}
              </p>
              <p>
                <strong>Ruas:</strong> {selectedGerbang.ruas}
              </p>
              <p>
                <strong>Lokasi:</strong> {selectedGerbang.lokasi}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    selectedGerbang.status === "Aktif"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedGerbang.status}
                </span>
              </p>
            </div>
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setShowViewModal(false)}
                className="bg-gray-700 text-white px-5 py-2 rounded-md hover:bg-gray-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedGerbang && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[500px] p-6">
            <h2 className="text-center text-lg font-semibold mb-6 text-gray-700">
              Edit Gerbang
            </h2>
            <form onSubmit={handleEditSubmit}>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-600">
                    Ruas*
                  </label>
                  <input
                    type="text"
                    className="border w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedGerbang.ruas}
                    onChange={(e) =>
                      setSelectedGerbang({
                        ...selectedGerbang,
                        ruas: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-600">
                    Gerbang*
                  </label>
                  <input
                    type="text"
                    className="border w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedGerbang.nama}
                    onChange={(e) =>
                      setSelectedGerbang({
                        ...selectedGerbang,
                        nama: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="border border-gray-400 text-gray-700 px-5 py-2 rounded-md hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-gray-800 text-white px-5 py-2 rounded-md hover:bg-gray-900"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && selectedGerbang && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-[400px] p-6 text-center">
            <h2 className="text-lg font-semibold mb-3 text-gray-700">
              Hapus Data Gerbang
            </h2>
            <p className="text-gray-600 mb-6">
              Apakah kamu yakin ingin menghapus{" "}
              <strong>{selectedGerbang.nama}</strong>?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="border border-gray-400 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterGerbang;
