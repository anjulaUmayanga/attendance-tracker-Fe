import apiService from "./apiService";

export const loginUser = async (data) => {
    const response = await apiService.post("/users/login/", data);
    return response.data;
}

// export const a  = async (data) => {
//     const response = await apiService.post("/users/register/", data);
//     return response.data;
// }

export const registerUser = async (userData) => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    
    // Add all text fields with correct names that match backend expectations
    formData.append('firstName', userData.first_name);
    formData.append('lastName', userData.last_name);
    formData.append('userName', userData.userName);
    formData.append('email', userData.email);
    formData.append('password', userData.password);
    formData.append('password2', userData.password); // Backend expects this
    formData.append('phoneNo', userData.mobile_no);
    formData.append('faculty', userData.faculty);
    formData.append('gender', userData.gender);
    formData.append('admin', userData.admin);
    
    // Add profile images - this is the key fix
    if (userData.profile_images && userData.profile_images.length > 0) {
      userData.profile_images.forEach((file) => {
        if (file instanceof File) {
          formData.append('images', file); // Backend expects 'images' key
        }
      });
    }
    
    // Log FormData contents for debugging
    console.log('=== FormData Contents ===');
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`${key}:`, value.name, `(${value.size} bytes)`);
      } else {
        console.log(`${key}:`, value);
      }
    }
    
    const response = await apiService.post('/users/register/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

export const getUsersbyRole = async (role) => {
    const queryParams = new URLSearchParams();
    if (role) queryParams.append("role", role);
    const url = `/users/role/${role}/`
    console.log('url: ', url)
    const response = await apiService.get(url);
    return response.data;
}

export const deleteUser = async (id) => {
    const response = await apiService.delete(`/users/delete/${id}/`);
    return response.data;
}

export const getUserById = async (userId) => {
  try {
    const response = await apiService.get(`/users/${userId}/`);
    return response.data;
  } catch (error) {
    console.error('Get user error:', error);
    throw error;
  }
};

export const updateUser = async (userId, userData) => {
  try {
    // Create FormData for file upload
    const formData = new FormData();
    
    // Add text fields
    if (userData.first_name) formData.append('first_name', userData.first_name);
    if (userData.last_name) formData.append('last_name', userData.last_name);
    if (userData.mobile_no) formData.append('mobile_no', userData.mobile_no);
    if (userData.faculty) formData.append('faculty', userData.faculty);
    if (userData.gender) formData.append('gender', userData.gender);
    
    // Add new profile images if any
    if (userData.profile_images && userData.profile_images.length > 0) {
      userData.profile_images.forEach((file) => {
        if (file instanceof File) {
          formData.append('images', file);
        }
      });
    }
    
    // Log FormData contents for debugging
    console.log('=== Update FormData Contents ===');
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`${key}:`, value.name, `(${value.size} bytes)`);
      } else {
        console.log(`${key}:`, value);
      }
    }
    
    const response = await apiService.put(`/users/${userId}/update/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Update user error:', error);
    throw error;
  }
};

export const getStudentStatus = async ()=>{
  try{
  const response = await apiService.get(`/users/stats/`);
  return(response.data);
  
  }
  catch(error){
    console.log(error);
  }
  
}

export const getAlldetails = async ()=>{
  try{
  const response = await apiService.get(`/users/me/`);
  return response.data;
  }
  catch(error){
    console.log(error);
  }
}
export const getAllAttendanceDetails = async ()=>{
  try{
  const response = await apiService.get(`/users/attendance-details/`);
  return response.data;
  }
  catch(error){
    console.log(error);
  }
}