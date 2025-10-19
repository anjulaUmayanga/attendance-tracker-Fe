import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { AddUserSchema } from '../../utils/YupValidation';
import { updateUser, getUserById } from '../../api/users';

export default function EditUsers({ setIsOpen, setLoading, userId, userType = 'student' }) {
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userLoading, setUserLoading] = useState(true);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordUpdateLoading, setPasswordUpdateLoading] = useState(false);

  // Password form validation schema
  const PasswordSchema = Yup.object().shape({
    
    newPassword: Yup.string()
      .min(6, 'New password must be at least 6 characters')
      .required('New password is required')
      .notOneOf([Yup.ref('currentPassword')], 'New password must be different from current password'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('newPassword')], 'Passwords must match')
      .required('Please confirm your new password'),
  });

  // Main form for user details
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
    validationSchema: AddUserSchema.shape({
      // Remove email and username validation for edit mode
      email: undefined,
      userName: undefined,
      password: undefined, // Make password optional for edit
    }),
    onSubmit: async (values) => {
      setIsSubmitting(true);

      try {
        const data = {
          first_name: values.firstName,
          last_name: values.lastName,
          mobile_no: values.phoneNo,
          gender: values.gender,
          faculty: values.faculty,
          profile_images: values.profileImages,
          // Don't include email, username, password in edit
        };

        const response = await updateUser(userId, data);
        console.log("User updated successfully:", response);
        setLoading(true);
        setIsOpen(false);
        handleReset();
      } catch (error) {
        console.error("Update failed:", error);
        alert(
          "Update failed: " +
            (error.response?.data?.error || error.message)
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Password form
  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: PasswordSchema,
    onSubmit: async (values, { resetForm }) => {
      setPasswordUpdateLoading(true);

      try {
        const passwordData = {
          current_password: values.currentPassword,
          new_password: values.newPassword,
        };

        // Assuming you have an updateUserPassword API function
        // If not, you can use the same updateUser function with password data
        const response = await updateUser(userId, passwordData);
        console.log("Password updated successfully:", response);
        
        alert("Password updated successfully!");
        resetForm();
        setShowPasswordSection(false);
      } catch (error) {
        console.error("Password update failed:", error);
        alert(
          "Password update failed: " +
            (error.response?.data?.error || error.message)
        );
      } finally {
        setPasswordUpdateLoading(false);
      }
    },
  });

  // Load user data when component mounts
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setUserLoading(true);
        const userData = await getUserById(userId);
        
        // Set form values
        formik.setValues({
          firstName: userData.first_name || '',
          lastName: userData.last_name || '',
          phoneNo: userData.mobile_no || '',
          gender: userData.gender || '',
          faculty: userData.faculty || '',
          profileImages: [],
          userName: userData.username || '',
          email: userData.email || '',
          password: '', // Don't pre-fill password
        });

        // Handle existing images if any
        if (userData.images && userData.images.length > 0) {
          const existingPreviews = userData.images.map((img, index) => ({
            url: img.url || img.image,
            name: img.name || `Image ${index + 1}`,
            isExisting: true,
            id: img.id
          }));
          setImagePreviews(existingPreviews);
        }

      } catch (error) {
        console.error("Failed to load user data:", error);
        alert("Failed to load user data");
        setIsOpen(false);
      } finally {
        setUserLoading(false);
      }
    };

    if (userId) {
      loadUserData();
    }
  }, [userId]);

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
        file: file,
        isExisting: false
      }));
      
      formik.setFieldValue('profileImages', newImages);
      setImagePreviews([...currentPreviews, ...newPreviews]);
    }
    
    event.target.value = '';
  };

  const removeImage = (indexToRemove) => {
    const currentImages = formik.values.profileImages || [];
    const currentPreviews = imagePreviews || [];
    
    // Revoke URL for new images only
    if (currentPreviews[indexToRemove]?.url && !currentPreviews[indexToRemove]?.isExisting) {
      URL.revokeObjectURL(currentPreviews[indexToRemove].url);
    }
    
    const newImages = currentImages.filter((_, index) => index !== indexToRemove);
    const newPreviews = currentPreviews.filter((_, index) => index !== indexToRemove);
    
    formik.setFieldValue('profileImages', newImages);
    setImagePreviews(newPreviews);
  };

  const handleReset = () => {
    // Clean up preview URLs for new images only
    imagePreviews.forEach(preview => {
      if (preview.url && !preview.isExisting) {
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

  const togglePasswordSection = () => {
    setShowPasswordSection(!showPasswordSection);
    if (!showPasswordSection) {
      passwordFormik.resetForm();
    }
  };

  if (userLoading) {
    return (
      <div className="container-fluid p-0 mt-3 bg-white">
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading user data...</span>
          </div>
        </div>
      </div>
    );
  }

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
            <label className="form-label fw-semibold text-dark">First Name *</label>
            <input
              type="text"
              className={`form-control border-2 ${formik.touched.firstName && formik.errors.firstName ? 'border-danger bg-light' : 'border-secondary'}`}
              placeholder="Enter first name"
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              {...formik.getFieldProps('firstName')}
            />
            {formik.touched.firstName && formik.errors.firstName && (
              <small className="text-danger fw-bold mt-1 d-block">{formik.errors.firstName}</small>
            )}
          </div>
          
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">Last Name *</label>
            <input
              type="text"
              className={`form-control border-2 ${formik.touched.lastName && formik.errors.lastName ? 'border-danger bg-light' : 'border-secondary'}`}
              placeholder="Enter last name"
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              {...formik.getFieldProps('lastName')}
            />
            {formik.touched.lastName && formik.errors.lastName && (
              <small className="text-danger fw-bold mt-1 d-block">{formik.errors.lastName}</small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">Phone Number *</label>
            <input
              type="text"
              className={`form-control border-2 ${formik.touched.phoneNo && formik.errors.phoneNo ? 'border-danger bg-light' : 'border-secondary'}`}
              placeholder="Enter phone number"
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              {...formik.getFieldProps('phoneNo')}
            />
            {formik.touched.phoneNo && formik.errors.phoneNo && (
              <small className="text-danger fw-bold mt-1 d-block">{formik.errors.phoneNo}</small>
            )}
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">Gender *</label>
            <select
              className={`form-select border-2 ${formik.touched.gender && formik.errors.gender ? 'border-danger bg-light' : 'border-secondary'}`}
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              {...formik.getFieldProps('gender')}
            >
              <option value="" disabled>Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {formik.touched.gender && formik.errors.gender && (
              <small className="text-danger fw-bold mt-1 d-block">{formik.errors.gender}</small>
            )}
          </div>
          
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">Faculty *</label>
            <select
              className={`form-select border-2 ${formik.touched.faculty && formik.errors.faculty ? 'border-danger bg-light' : 'border-secondary'}`}
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              {...formik.getFieldProps('faculty')}
            >
              <option value="" disabled>Select Faculty</option>
              <option value="science">Science</option>
              <option value="arts">Arts</option>
              <option value="engineering">Engineering</option>
              <option value="business">Business</option>
              <option value="medicine">Medicine</option>
            </select>
            {formik.touched.faculty && formik.errors.faculty && (
              <small className="text-danger fw-bold mt-1 d-block">{formik.errors.faculty}</small>
            )}
          </div>
        </div>

        {/* Profile Images Section */}
        <div className="row g-3 mt-2">
          <div className="col-12">
            <label className="form-label fw-semibold text-dark">
              Profile Images 
              <span className="text-muted">({imagePreviews.length}/4)</span>
            </label>
            
            {canAddMoreImages() && (
              <div className="position-relative mb-3">
                <input
                  type="file"
                  className="position-absolute opacity-0 w-100 h-100"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  style={{ cursor: 'pointer', zIndex: 2 }}
                />
                <div 
                  className="border-2 border-secondary border-dashed bg-light text-center py-4 position-relative"
                  style={{ borderRadius: '10px', cursor: 'pointer' }}
                >
                  <i className="bi bi-cloud-upload fs-3 text-secondary mb-2 d-block"></i>
                  <p className="mb-0 text-secondary fw-semibold">
                    Upload Profile Images
                  </p>
                  <small className="text-muted">
                    Click to browse files (Max 4 images, {4 - imagePreviews.length} remaining)
                  </small>
                </div>
              </div>
            )}
            
            {imagePreviews.length > 0 && (
              <div className="row g-3 mt-2">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="col-md-6 col-lg-3">
                    <div className="position-relative">
                      <div 
                        className="border rounded-3 overflow-hidden bg-light"
                        style={{ aspectRatio: '1/1' }}
                      >
                        <img 
                          src={preview.url} 
                          alt={`Preview ${index + 1}`} 
                          className="w-100 h-100 object-fit-cover"
                        />
                      </div>
                      
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 rounded-circle p-1 d-flex align-items-center justify-content-center"
                        style={{ width: '28px', height: '28px' }}
                        onClick={() => removeImage(index)}
                        title="Remove image"
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                      
                      <div className="mt-2">
                        <small 
                          className="text-muted d-block text-truncate fw-medium"
                          title={preview.name}
                          style={{ fontSize: '0.75rem' }}
                        >
                          {preview.name}
                          {preview.isExisting && <span className="badge bg-info ms-1">Existing</span>}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!canAddMoreImages() && (
              <div className="alert alert-info d-flex align-items-center mt-2" role="alert">
                <i className="bi bi-info-circle-fill me-2"></i>
                <span>Maximum 4 images uploaded. Remove an image to add a new one.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Account Details Section - READ ONLY */}
      <div className="mb-4">
        <h5 className="text-primary mb-3 d-flex align-items-center">
          <i className="bi bi-key-fill me-2"></i>
          Account Details
          <small className="text-muted ms-2">(Read Only)</small>
        </h5>
        <hr className="mb-4" />
        
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">
              Username 
              <i className="bi bi-lock-fill text-warning ms-1" title="Cannot be edited"></i>
            </label>
            <input
              type="text"
              className="form-control border-2 border-secondary bg-light"
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              value={formik.values.userName}
              disabled
              readOnly
            />
            <small className="text-muted">Username cannot be changed</small>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold text-dark">
              Email Address 
              <i className="bi bi-lock-fill text-warning ms-1" title="Cannot be edited"></i>
            </label>
            <input
              type="email"
              className="form-control border-2 border-secondary bg-light"
              style={{ borderRadius: '10px', padding: '12px 16px' }}
              value={formik.values.email}
              disabled
              readOnly
            />
            <small className="text-muted">Email cannot be changed</small>
          </div>
        </div>

        <div className="alert alert-info mt-3" role="alert">
          <i className="bi bi-info-circle me-2"></i>
          <strong>Note:</strong> Username and email cannot be modified for security reasons.
        </div>
      </div>

      {/* Password Change Section */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="text-warning mb-0 d-flex align-items-center">
            <i className="bi bi-shield-lock me-2"></i>
            Change Password
          </h5>
          <button
            type="button"
            className={`btn btn-sm ${showPasswordSection ? 'btn-outline-warning' : 'btn-warning'}`}
            onClick={togglePasswordSection}
          >
            <i className={`bi bi-${showPasswordSection ? 'eye-slash' : 'eye'} me-2`}></i>
            {showPasswordSection ? 'Hide' : 'Show'} Password Section
          </button>
        </div>
        <hr className="mb-4" />

        {showPasswordSection && (
          <form onSubmit={passwordFormik.handleSubmit}>
            <div className="row g-3">
              

              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">New Password *</label>
                <input
                  type="password"
                  className={`form-control border-2 ${passwordFormik.touched.newPassword && passwordFormik.errors.newPassword ? 'border-danger bg-light' : 'border-secondary'}`}
                  placeholder="Enter new password"
                  style={{ borderRadius: '10px', padding: '12px 16px' }}
                  {...passwordFormik.getFieldProps('newPassword')}
                />
                {passwordFormik.touched.newPassword && passwordFormik.errors.newPassword && (
                  <small className="text-danger fw-bold mt-1 d-block">{passwordFormik.errors.newPassword}</small>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">Confirm New Password *</label>
                <input
                  type="password"
                  className={`form-control border-2 ${passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword ? 'border-danger bg-light' : 'border-secondary'}`}
                  placeholder="Confirm new password"
                  style={{ borderRadius: '10px', padding: '12px 16px' }}
                  {...passwordFormik.getFieldProps('confirmPassword')}
                />
                {passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword && (
                  <small className="text-danger fw-bold mt-1 d-block">{passwordFormik.errors.confirmPassword}</small>
                )}
              </div>
            </div>

            <div className="alert alert-warning mt-3" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              <strong>Security Notice:</strong> 
              <ul className="mb-0 mt-2">
                <li>Password must be at least 6 characters long</li>
                <li>New password must be different from your current password</li>
                <li>Make sure to remember your new password</li>
              </ul>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button
                type="submit"
                className="btn btn-warning px-4 py-2 fw-semibold position-relative"
                style={{ borderRadius: '8px', minWidth: '140px' }}
                disabled={passwordUpdateLoading}
              >
                {passwordUpdateLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-shield-check me-2"></i>
                    Update Password
                  </>
                )}
              </button>
              
              <button
                type="button"
                className="btn btn-outline-secondary px-4 py-2 fw-semibold"
                style={{ borderRadius: '8px' }}
                onClick={() => {
                  passwordFormik.resetForm();
                  setShowPasswordSection(false);
                }}
              >
                <i className="bi bi-x-circle me-2"></i>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Action Buttons */}
      <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
        <button 
          type="button" 
          className="btn btn-secondary px-4 py-2 fw-semibold"
          style={{ borderRadius: '8px' }}
          onClick={() => setIsOpen(false)}
        >
          <i className="bi bi-x-circle me-2"></i>
          Cancel
        </button>
        <button 
          type="button" 
          className="btn btn-success px-4 py-2 fw-semibold position-relative"
          style={{ borderRadius: '8px', minWidth: '120px' }}
          disabled={isSubmitting}
          onClick={formik.handleSubmit}
        >
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Updating...
            </>
          ) : (
            <>
              <i className="bi bi-check-circle me-2"></i>
              Update User
            </>
          )}
        </button>
      </div>
    </div>
  );
}