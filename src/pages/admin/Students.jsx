import React, { useEffect, useState } from "react";
import { getUsersbyRole, deleteUser } from "../../api/users";
import { PlusIcon, PencilIcon, Trash } from "lucide-react";
import { IoIosArrowBack } from "react-icons/io";
import EditUsers from '../../components/ui/EditUsers'; 
import AddUsers from "../../components/ui/AddUsers";

export default function Students() {
  const [students, setStudents] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  const getStudents = () => {
    getUsersbyRole("student")
      .then((res) => {
        if (res) {
          setStudents(res);
        }
      })
      .catch((err) => {
        console.log("Can't get students");
      });
  };

  useEffect(() => {
    getStudents();
  }, []);

  useEffect(() => {
    if (loading) {
      getStudents();
      setLoading(false);
    }
  }, [loading]);

  const handleAddStudent = () => {
    setIsAddOpen(true);
  };

  const handleEditStudent = (studentId) => {
    setEditingUserId(studentId);
    setIsEditOpen(true);
  };

  const handleDelete = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        const response = await deleteUser(studentId);
        console.log("Delete response: ", response);
        setLoading(true);
      } catch (error) {
        console.error("Delete failed:", error);
        alert("Failed to delete student: " + (error.response?.data?.error || error.message));
      }
    }
  };

  // Show Add Student Form
  if (isAddOpen) {
    return (
      <>
        <div className="d-flex flex-row gap-5">
          <button
            className="btn btn-light"
            onClick={() => setIsAddOpen(false)}
          >
            <IoIosArrowBack />
          </button>
          <h1>Add Student</h1>
        </div>
        <AddUsers setIsOpen={setIsAddOpen} setLoading={setLoading} />
      </>
    );
  }

  // Show Edit Student Form
  if (isEditOpen) {
    return (
      <>
        <div className="d-flex flex-row gap-5">
          <button
            className="btn btn-light"
            onClick={() => {
              setIsEditOpen(false);
              setEditingUserId(null);
            }}
          >
            <IoIosArrowBack />
          </button>
          <h1>Edit Student</h1>
        </div>
        <EditUsers 
          setIsOpen={setIsEditOpen} 
          setLoading={setLoading} 
          userId={editingUserId}
          userType="student"
        />
      </>
    );
  }

  // Show Students List
  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Students Management</h2>
        <button className="btn btn-primary" onClick={handleAddStudent}>
          <PlusIcon size={16} />
          Add Student
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>No</th>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Faculty</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students && students.length > 0 ? (
              students.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="avatar me-2">
                        {student.photo ? (
                          <img
                            src={student.photo}
                            alt={student.name}
                            className="rounded-circle"
                            width="32"
                            height="32"
                          />
                        ) : (
                          <div
                            className="bg-secondary rounded-circle d-flex align-items-center justify-content-center text-white"
                            style={{
                              width: "32px",
                              height: "32px",
                              fontSize: "14px",
                            }}
                          >
                            {student.name
                              ? student.name.charAt(0).toUpperCase()
                              : "S"}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="fw-semibold">
                          {student.name ||
                            `${student.first_name} ${student.last_name}`}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-info text-dark">
                      {student.username}
                    </span>
                  </td>
                  <td>{student.email}</td>
                  <td>
                    {student.faculty ? (
                      <span className="badge bg-success">
                        {student.faculty}
                      </span>
                    ) : (
                      <span className="text-muted">Not specified</span>
                    )}
                  </td>
                  <td>
                    {student.mobile_no ? (
                      student.mobile_no
                    ) : (
                      <span className="text-muted">Not provided</span>
                    )}
                  </td>
                  <td>
                    <div className="btn-group" role="group">
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditStudent(student.id)}
                        title="Edit student"
                      >
                        <PencilIcon size={16} />
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(student.id)}
                        title="Delete student"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  {students === null ? (
                    <div className="d-flex justify-content-center">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-muted">
                      <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                      No students found
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {students && students.length > 0 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Showing {students.length} student
            {students.length !== 1 ? "s" : ""}
          </small>
        </div>
      )}
    </div>
  );
}