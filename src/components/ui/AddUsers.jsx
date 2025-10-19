import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { AddUserSchema } from '../../utils/YupValidation';
import { registerUser } from '../../api/users';
import { getFaculty } from '../../api/sessions';

export default function AddUsers({ setIsOpen,setLoading }) {
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [faculty,setFaculty] = useState([]);

  const pathname = window.location.pathname; 

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      phoneNo: "",
      gender: "",
      faculty: "",
      profileImages: [],
      userName: "",
      email: "",
      password: "",
    },
    validationSchema: AddUserSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      values.profileImages?.forEach((file, index) => {
        console.log(`Image ${index + 1}:`, file.name);
      });

      const admin = pathname.includes("/students") ? false : true;
      const data = {
        first_name: values.firstName,
        last_name: values.lastName,
        mobile_no: values.phoneNo,
        gender: values.gender,
        faculty: values.faculty,
        profile_images: values.profileImages,
        userName: values.userName,
        email: values.email,
        password: values.password,
        admin,
      };
      registerUser(data)
        .then((res) => {
          console.log("User registered successfully:", res);
          setLoading(true);
        })
        .catch((error) => {
          console.error("Registration failed:", error);
          alert(
            "Registration failed: " +
              (error.response?.data?.error || error.message)
          );
        });

      setLoading(true)
      setIsSubmitting(false);
      handleReset();
      setIsOpen(false);
    },
  });
  useEffect(() => {
      const fetchFaculty = async () => {
        try {
          const response = await getFaculty()
          setFaculty(response.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchFaculty();
    }, []);

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);
    const currentImages = formik.values.profileImages || [];
    const currentPreviews = imagePreviews || [];
    
    // Limit to 4 images total
    const availableSlots = 4 - currentImages.length;
    const filesToAdd = files.slice(0, availableSlots);
    
    if (filesToAdd.length > 0) {
      const newImages = [...currentImages, ...filesToAdd];
      const newPreviews = filesToAdd.map(file => ({
        url: URL.createObjectURL(file),
        name: file.name,
        file: file
      }));
      
      formik.setFieldValue('profileImages', newImages);
      setImagePreviews([...currentPreviews, ...newPreviews]);
    }
    
    // Reset file input
    event.target.value = '';
  };

  const removeImage = (indexToRemove) => {
    const currentImages = formik.values.profileImages || [];
    const currentPreviews = imagePreviews || [];
    
    // Revoke the URL to free memory
    if (currentPreviews[indexToRemove]?.url) {
      URL.revokeObjectURL(currentPreviews[indexToRemove].url);
    }
    
    const newImages = currentImages.filter((_, index) => index !== indexToRemove);
    const newPreviews = currentPreviews.filter((_, index) => index !== indexToRemove);
    
    formik.setFieldValue('profileImages', newImages);
    setImagePreviews(newPreviews);
  };

  const handleReset = () => {
    // Clean up preview URLs
    imagePreviews.forEach(preview => {
      if (preview.url) {
        URL.revokeObjectURL(preview.url);
      }
    });
    
    formik.resetForm();
    setImagePreviews([]);
  };

  const canAddMoreImages = () => {
    const currentImages = formik.values.profileImages || [];
    return currentImages.length < 4;
  };

  return (
    <div className="container-fluid p-0 mt-3 bg-white">
      {/* Basic Information Section */}
      <div className="mb-4">
        <h5 className="text-primary mb-3 d-flex align-items-center">
          <i className="bi bi-person-circle me-2"></i>
          Basic Information
        </h5>
        <hr className="mb-4" />

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">
              First Name *
            </label>
            <input
              type="text"
              className={`form-control border-2 ${
                formik.touched.firstName && formik.errors.firstName
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter first name"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("firstName")}
            />
            {formik.touched.firstName && formik.errors.firstName && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.firstName}
              </small>
            )}
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">
              Last Name *
            </label>
            <input
              type="text"
              className={`form-control border-2 ${
                formik.touched.lastName && formik.errors.lastName
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter last name"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("lastName")}
            />
            {formik.touched.lastName && formik.errors.lastName && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.lastName}
              </small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Phone Number *
            </label>
            <input
              type="text"
              className={`form-control border-2 ${
                formik.touched.phoneNo && formik.errors.phoneNo
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter phone number"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("phoneNo")}
            />
            {formik.touched.phoneNo && formik.errors.phoneNo && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.phoneNo}
              </small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">Gender *</label>
            <select
              className={`form-select border-2 ${
                formik.touched.gender && formik.errors.gender
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("gender")}
            >
              <option value="" disabled>
                Select Gender
              </option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {formik.touched.gender && formik.errors.gender && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.gender}
              </small>
            )}
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">
              Faculty *
            </label>
            <select
              className={`form-select border-2 ${
                formik.touched.faculty && formik.errors.faculty
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("faculty")}
            >
              <option value="" disabled>
                Select Faculty
              </option>
              {faculty && faculty.length > 0 ? (
                faculty.map((fac, indx) => (
                  <option key={indx} value={fac.id}>
                    {fac.code} - {fac.name} ({fac.description})
                  </option>
                ))
              ) : (
                <option value="no-faculty" disabled>
                  No faculty found
                </option>
              )}
            </select>
            {formik.touched.faculty && formik.errors.faculty && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.faculty}
              </small>
            )}
          </div>
        </div>

        {/* Updated Profile Images Section */}
        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Profile Images
              <span className="text-muted">({imagePreviews.length}/4)</span>
            </label>

            {/* Upload Area - Only show if can add more images */}
            {canAddMoreImages() && (
              <div className="position-relative mb-3">
                <input
                  type="file"
                  className="position-absolute opacity-0 w-100 h-100"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  style={{ cursor: "pointer", zIndex: 2 }}
                />
                <div
                  className="border-2 border-secondary border-dashed bg-light text-center py-4 position-relative"
                  style={{ borderRadius: "10px", cursor: "pointer" }}
                >
                  <i className="bi bi-cloud-upload fs-3 text-secondary mb-2 d-block"></i>
                  <p className="mb-0 text-secondary fw-semibold">
                    Upload Profile Images
                  </p>
                  <small className="text-muted">
                    Click to browse files (Max 4 images,{" "}
                    {4 - imagePreviews.length} remaining)
                  </small>
                </div>
              </div>
            )}

            {/* Image Preview Grid */}
            {imagePreviews.length > 0 && (
              <div className="row g-3 mt-2">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="col-md-6 col-lg-3">
                    <div className="position-relative">
                      <div
                        className="border rounded-3 overflow-hidden bg-light"
                        style={{ aspectRatio: "1/1" }}
                      >
                        <img
                          src={preview.url}
                          alt={`Preview ${index + 1}`}
                          className="w-100 h-100 object-fit-cover"
                        />
                      </div>

                      {/* Delete button */}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 rounded-circle p-1 d-flex align-items-center justify-content-center"
                        style={{ width: "28px", height: "28px" }}
                        onClick={() => removeImage(index)}
                        title="Remove image"
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>

                      {/* Image name */}
                      <div className="mt-2">
                        <small
                          className="text-muted d-block text-truncate fw-medium"
                          title={preview.name}
                          style={{ fontSize: "0.75rem" }}
                        >
                          {preview.name}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Show message when max images reached */}
            {!canAddMoreImages() && (
              <div
                className="alert alert-info d-flex align-items-center mt-2"
                role="alert"
              >
                <i className="bi bi-info-circle-fill me-2"></i>
                <span>
                  Maximum 4 images uploaded. Remove an image to add a new one.
                </span>
              </div>
            )}

            {formik.touched.profileImages && formik.errors.profileImages && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.profileImages}
              </small>
            )}
          </div>
        </div>
      </div>

      {/* Account Details Section */}
      <div className="mb-4">
        <h5 className="text-primary mb-3 d-flex align-items-center">
          <i className="bi bi-key-fill me-2"></i>
          Account Details
        </h5>
        <hr className="mb-4" />

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Username *
            </label>
            <input
              type="text"
              className={`form-control border-2 ${
                formik.touched.userName && formik.errors.userName
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter username"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("userName")}
            />
            {formik.touched.userName && formik.errors.userName && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.userName}
              </small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Email Address *
            </label>
            <input
              type="email"
              className={`form-control border-2 ${
                formik.touched.email && formik.errors.email
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter email address"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("email")}
            />
            {formik.touched.email && formik.errors.email && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.email}
              </small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Password *
            </label>
            <input
              type="password"
              className={`form-control border-2 ${
                formik.touched.password && formik.errors.password
                  ? "border-danger bg-light"
                  : "border-secondary"
              }`}
              placeholder="Enter password"
              style={{ borderRadius: "10px", padding: "12px 16px" }}
              {...formik.getFieldProps("password")}
            />
            {formik.touched.password && formik.errors.password && (
              <small className="text-danger fw-bold mt-1 d-block">
                {formik.errors.password}
              </small>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
        <button
          type="button"
          className="btn btn-secondary px-4 py-2 fw-semibold"
          style={{ borderRadius: "8px" }}
          onClick={handleReset}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Reset
        </button>
        <button
          type="button"
          className="btn btn-success px-4 py-2 fw-semibold position-relative"
          style={{ borderRadius: "8px", minWidth: "120px" }}
          disabled={isSubmitting}
          onClick={formik.handleSubmit}
        >
          {isSubmitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Saving...
            </>
          ) : (
            <>
              <i className="bi bi-check-circle me-2"></i>
              Save User
            </>
          )}
        </button>
      </div>
    </div>
  );
}