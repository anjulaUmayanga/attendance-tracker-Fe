import React, { useEffect, useState } from 'react'
import { deleteUser, getUsersbyRole } from '../../api/users';
import { IoIosArrowBack } from 'react-icons/io';
import AddUsers from '../../components/ui/addUsers';
import EditUsers from '../../components/ui/EditUsers';
import { PencilIcon, PlusIcon, Trash } from 'lucide-react';

export default function Teachers() {
    const [admins, setAdmins] = useState(null);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);
    const [loading, setLoading] = useState(false);

    const getAdmins = () => {
        getUsersbyRole('admin').then((res) => {
            if (res) {
                setAdmins(res);
            }
        }).catch((err) => {
            console.log('cant get admins');
        })
    }
    
    useEffect(() => {
        getAdmins();
    }, [])
    

    useEffect(() => {
        if(loading){
            getAdmins();
            setLoading(false);
        }
    }, [loading]);
    
    const handleAddAdmin = () => {
        setIsAddOpen(true);
        console.log('Add admin clicked');
    }

    const handleEditAdmin = (adminId) => {
        setEditingUserId(adminId);
        setIsEditOpen(true);
    };
    
    const handleDelete = async (adminId) => {
        if (window.confirm("Are you sure you want to delete this admin?")) {
            try {
                const response = await deleteUser(adminId);
                console.log('Delete response: ', response);
                setLoading(true);
            } catch (error) {
                console.error("Delete failed:", error);
                alert("Failed to delete admin: " + (error.response?.data?.error || error.message));
            }
        }
    }

    // Show Add Admin Form
    if (isAddOpen) {
        return (
            <>
                <div className='d-flex flex-row gap-5'>
                    <button className='btn btn-light' onClick={() => setIsAddOpen(false)}>
                        <IoIosArrowBack />
                    </button>
                    <h1>Add Admin</h1>
                </div>
                <AddUsers setIsOpen={setIsAddOpen} setLoading={setLoading}/>
            </>
        );
    }

    // Show Edit Admin Form
    if (isEditOpen) {
        return (
            <>
                <div className='d-flex flex-row gap-5'>
                    <button className='btn btn-light' onClick={() => {
                        setIsEditOpen(false);
                        setEditingUserId(null);
                    }}>
                        <IoIosArrowBack />
                    </button>
                    <h1>Edit Admin</h1>
                </div>
                <EditUsers 
                    setIsOpen={setIsEditOpen} 
                    setLoading={setLoading}
                    userId={editingUserId}
                    userType="admin"
                />
            </>
        );
    }

    // Show Admins List
    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Admins Management</h2>
                <button className="btn btn-primary" onClick={handleAddAdmin}>
                    <PlusIcon size={16} />
                    Add Admin
                </button>
            </div>

            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th scope="col">No</th>
                            <th scope="col">Name</th>
                            <th scope="col">Username</th>
                            <th scope="col">Email</th>
                            <th scope="col">Faculty</th>
                            <th scope="col">Contact</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {admins && admins.length > 0 ? (
                            admins.map((admin, index) => (
                                <tr key={admin.id}>
                                    <td>{index + 1}</td>
                                    <td>
                                        <div className="d-flex align-items-center">
                                            <div className="avatar me-2">
                                                {admin.photo ? (
                                                    <img
                                                        src={admin.photo}
                                                        alt={admin.name}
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
                                                        {admin.name
                                                            ? admin.name.charAt(0).toUpperCase()
                                                            : "A"}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <div className="fw-semibold">
                                                    {admin.name ||
                                                        `${admin.first_name} ${admin.last_name}`}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge bg-info text-dark">
                                            {admin.username}
                                        </span>
                                    </td>
                                    <td>{admin.email}</td>
                                    <td>
                                        {admin.faculty ? (
                                            <span className="badge bg-success">
                                                {admin.faculty}
                                            </span>
                                        ) : (
                                            <span className="text-muted">Not specified</span>
                                        )}
                                    </td>
                                    <td>
                                        {admin.mobile_no ? (
                                            admin.mobile_no
                                        ) : (
                                            <span className="text-muted">Not provided</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="btn-group" role="group">
                                            <button 
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => handleEditAdmin(admin.id)}
                                                title="Edit admin"
                                            >
                                                <PencilIcon size={16} />
                                            </button>
                                           
                                            <button 
                                                className="btn btn-sm btn-outline-danger" 
                                                onClick={() => handleDelete(admin.id)}
                                                title="Delete admin"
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
                                    {admins === null ? (
                                        <div className="d-flex justify-content-center">
                                            <div
                                                className="spinner-border text-primary"
                                                role="status"
                                            >
                                                <span className="visually-hidden">
                                                    Loading...
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-muted">
                                            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                                            No admins found
                                        </div>
                                    )}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {admins && admins.length > 0 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <small className="text-muted">
                        Showing {admins.length} admin{admins.length !== 1 ? "s" : ""}
                    </small>
                </div>
            )}
        </div>
    );
}