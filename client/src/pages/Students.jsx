import { useEffect, useState } from "react";

import api from "../services/api";

import Sidebar from "../components/Sidebar";

function Students() {
  const [file, setFile] = useState(null);

  const [classes, setClasses] = useState([]);

  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [importType, setImportType] = useState("append");

  // GET CLASSES
  const fetchClasses = async () => {
    try {
      const response = await api.get("/students/classes");

      setClasses(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  // GET STUDENTS BY CLASS
  const fetchStudentsByClass = async (className) => {
    try {
      const response = await api.get(`/students/class/${className}`);

      setStudents(response.data);

      setSelectedClass(className);

      setShowModal(true);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // IMPORT EXCEL
  const importExcel = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append("file", file);

      formData.append("importType", importType);

      await api.post("/students/import", formData);

      alert(
        importType === "replace"
          ? "Data siswa berhasil diganti"
          : "Data siswa berhasil ditambahkan",
      );

      setFile(null);

      fetchClasses();
    } catch (error) {
      console.log(error);
    }
  };

  // DELETE STUDENT
  const deleteStudent = async (id) => {
    const confirmDelete = confirm("Yakin ingin menghapus siswa?");

    if (!confirmDelete) return;

    try {
      await api.delete(`/students/${id}`);

      alert("Data siswa berhasil dihapus");

      fetchStudentsByClass(selectedClass);

      fetchClasses();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />

      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        {/* HEADER */}

        <div className="mb-10">
          <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
            Data Siswa
          </h1>

          <p className="text-gray-600 mt-2">Sistem Data Siswa MTs Mujubangga</p>
        </div>

        {/* IMPORT FORM */}

        <form
          onSubmit={importExcel}
          className="bg-white p-5 md:p-8 rounded-2xl shadow-lg mb-10"
        >
          <h2 className="text-2xl font-bold text-blue-700 mb-6">
            Import Excel Siswa
          </h2>

          <div className="flex flex-col gap-5">
            {/* FILE */}

            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => setFile(e.target.files[0])}
              className="border p-4 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            {/* IMPORT TYPE */}

            <div className="flex flex-col md:flex-row gap-5 md:items-center">
              <select
                value={importType}
                onChange={(e) => setImportType(e.target.value)}
                className="border p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="append">Tambahkan Data</option>

                <option value="replace">Ganti Semua Data</option>
              </select>

              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold">
                Import Excel
              </button>
            </div>

            {/* INFO */}

            <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl">
              <p className="text-blue-700 font-semibold">Format Excel:</p>

              <p className="mt-2 text-gray-600">
                Kolom wajib: nis, student_name, class_name
              </p>
            </div>
          </div>
        </form>

        {/* CLASS CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {classes.map((item) => (
            <div
              key={item.class_name}
              onClick={() => fetchStudentsByClass(item.class_name)}
              className="bg-white p-5 md:p-8 rounded-2xl shadow-lg cursor-pointer hover:bg-blue-100 hover:scale-105 transition duration-300"
            >
              <h2 className="text-2xl md:text-4xl font-bold text-blue-700">
                {item.class_name}
              </h2>

              <p className="mt-4 text-gray-600 text-lg">
                {item.total_students} siswa
              </p>
            </div>
          ))}
        </div>

        {/* MODAL */}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white w-[90%] max-w-6xl rounded-2xl shadow-2xl p-8 relative max-h-[90vh] overflow-auto">
              {/* CLOSE */}

              <button
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 bg-red-500 hover:bg-red-600 text-white w-10 h-10 rounded-full shadow-lg"
              >
                X
              </button>

              {/* TITLE */}

              <div className="mb-8">
                <h2 className="text-3xl font-bold text-blue-700">
                  Data Anggota Kelas {selectedClass}
                </h2>

                <p className="text-gray-600 mt-2">
                  Total: {students.length} siswa
                </p>
              </div>

              {/* TABLE */}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                  <thead>
                    <tr className="bg-blue-100 text-left">
                      <th className="p-4">No</th>
                      <th className="p-4">NIS</th>
                      <th className="p-4">Nama Siswa</th>
                      <th className="p-4">Kelas</th>
                      <th className="p-4">Alamat</th>
                      <th className="p-4">Emaill</th>
                      <th className="p-4">Nomor Handphone</th>
                      <th className="p-4">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student, index) => (
                      <tr
                        key={student.id}
                        className="border-b hover:bg-blue-50"
                      >
                        <td className="p-4">{index + 1}</td>

                        <td className="p-4 font-semibold text-blue-700">
                          {student.nis}
                        </td>

                        <td className="p-4">{student.member_name}</td>

                        <td className="p-4">{student.class_name}</td>

                        <td className="p-4">{student.address}</td>

                        <td className="p-4">{student.email}</td>

                        <td className="p-4">{student.phone}</td>

                        <td className="p-4">
                          <button
                            onClick={() => deleteStudent(student.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Students;
