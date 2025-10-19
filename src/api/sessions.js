import apiService from "./apiService";

export const addSubjects = async (data) => {
    const response = await apiService.post("/attendance/addsubjects/", data);
    return response.data;
}

export const getSubjects = async () => {
    const response = await apiService.get("/attendance/get-subjects/");
    return response.data;
}

export const addSessions = async (data) => {
    const response = await apiService.post("/attendance/add-sessions/", data);
    return response.data;
}

export const getSessions = async () => {
    const response = await apiService.get("/attendance/get-sessions/");
    return response.data;
}

export const deleteSession = async (session_id) => {
    const response = await apiService.delete(`/attendance/delete-sessions/${session_id}/`);
    return response.data;
}

export const active_sessions = async () => {
    const response = await apiService.get("/attendance/get-sessions/");
    return response.data;
}

export const addManualAttendance = async(attendances_data) => {
    const response = await apiService.post("/attendance/add-manual-attendance/", attendances_data);
    return response.data;
}

export const getFaculty = async () => {
    const response = await apiService.get("users/faculty")
    return response.data;
}

// Get session attendance records
export const getSessionAttendance = async (sessionId) => {
    try {
        const response = await apiService.get(`/attendance/attendance/${sessionId}/`);
        return response.data;
    } catch (error) {
        console.error('Error fetching session attendance:', error);
        throw error;
    }
};

// Update attendance record
export const updateAttendance = async (attendanceId, updateData) => {
    try {
        const response = await apiService.put(`/attendance/attendance/update/${attendanceId}/`, updateData);
        return response.data;
    } catch (error) {
        console.error('Error updating attendance:', error);
        throw error;
    }
};

// Delete attendance record
export const deleteAttendance = async (attendanceId) => {
    try {
        const response = await apiService.delete(`/attendance/attendance/delete/${attendanceId}/`);
        return response.data;
    } catch (error) {
        console.error('Error deleting attendance:', error);
        throw error;
    }
};

// Face recognition - single image processing
export const recognizeAttendance = async (imageData, sessionId) => {
    try {
        // Convert base64 to blob for FormData
        const response = await fetch(imageData);
        const blob = await response.blob();
        
        const formData = new FormData();
        formData.append('image', blob, 'image.jpg');
        formData.append('session_id', sessionId);
        
        const apiResponse = await apiService.post('/attendance/recognize-attendance/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return apiResponse.data;
    } catch (error) {
        console.error('Error in face recognition:', error);
        throw error;
    }
};

// Process single image - Same as recognize_attendance 
export const processSingleImage = async (imageData, sessionId) => {
    try {
        // Convert base64 to blob for FormData
        const response = await fetch(imageData);
        const blob = await response.blob();
        
        const formData = new FormData();
        formData.append('image', blob, 'image.jpg');
        formData.append('session_id', sessionId);
        
        const apiResponse = await apiService.post('/attendance/recognize_attendance/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return apiResponse.data;
    } catch (error) {
        console.error('Error processing single image:', error);
        throw error;
    }
};

// Face recognition - batch processing
export const batchFaceRecognition = async (formData) => {
    try {
        const response = await apiService.post('/attendance/batch-face-recognition/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error in batch face recognition:', error);
        throw error;
    }
};

// Start live recognition session
export const startLiveRecognitionAPI = async (sessionId) => {
    try {
        const response = await apiService.post('/attendance/start-live-recognition/', {
            session_id: sessionId
        });
        return response.data;
    } catch (error) {
        console.error('Error starting live recognition:', error);
        throw error;
    }
};

// Process live frame for real-time recognition
// Process live frame for real-time recognition
export const processLiveFrame = async (formData) => {
    try {
        // formData should already contain 'image' blob and 'session_id'
        const apiResponse = await apiService.post('/attendance/process-live-frame/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return apiResponse.data;
    } catch (error) {
        console.error('Error processing live frame:', error);
        throw error;
    }
};

// Debug face recognition
export const debugFaceRecognition = async (userId) => {
    try {
        const response = await apiService.post('/attendance/debug-face-recognition/', {
            user_id: userId
        });
        return response.data;
    } catch (error) {
        console.error('Error in debug face recognition:', error);
        throw error;
    }
};

// Test face matching between two users
export const testFaceMatching = async (user1Id, user2Id, threshold = 0.6) => {
    try {
        const response = await apiService.post('/attendance/test-face-matching/', {
            user1_id: user1Id,
            user2_id: user2Id,
            threshold: threshold
        });
        return response.data;
    } catch (error) {
        console.error('Error in test face matching:', error);
        throw error;
    }
};

// Get attendance summary for a session
export const getAttendanceSummary = async (sessionId) => {
    try {
        const response = await apiService.get(`/attendance/attendance-summary/?session_id=${sessionId}`);
        return response.data;
    } catch (error) {
        console.error('Error getting attendance summary:', error);
        throw error;
    }
};
export const getAllAttendance = async (sessionId) => {
    try {
        const response = await apiService.get(`/attendance/all-attendance/`);
        return response.data;
    } catch (error) {
        console.error('Error getting all attendance records:', error);
        throw error;
    }
};

export const markAbsentStudents  = async (sessionId) => {
    try {
        const response = await apiService.post(`/attendance/${sessionId}/mark-absent/`, {
            session_id: sessionId
        });
        return response.data;
    } catch (error) {
        console.error('Error in test face matching:', error);
        throw error;
    }
};