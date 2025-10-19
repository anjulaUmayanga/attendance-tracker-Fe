import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  UserPlus,
  Users,
  X,
  Check,
  Clock,
  UserX,
  PencilIcon,
  Trash,
  Zap,
  Brain,
  Upload,
  Play,
  Square,
} from "lucide-react";
import {
  active_sessions,
  addManualAttendance,
  startLiveRecognitionAPI,
  getSessionAttendance,
  updateAttendance,
  deleteAttendance,
  batchFaceRecognition,
  processLiveFrame,
  getAllAttendance,
  markAbsentStudents,
} from "../../api/sessions";
import { getUsersbyRole } from "../../api/users";

export default function EnhancedAttendance() {
  const [activeMode, setActiveMode] = useState(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [allAttendanceRecords, setAllAttendanceRecords] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState("");
  const [students, setStudents] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isLiveRecognition, setIsLiveRecognition] = useState(false);
  const [recognitionResults, setRecognitionResults] = useState([]);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [error, setError] = useState(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [processingStats, setProcessingStats] = useState({
    totalFrames: 0,
    recognizedFaces: 0,
    uniqueStudents: new Set(),
    avgConfidence: 0,
  });
  const [manualForm, setManualForm] = useState({
    session: "",
    student: "",
    status: "present",
    notes: "",
  });
  const [editForm, setEditForm] = useState({
    status: "present",
    notes: "",
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      stopLiveRecognition();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const initializeData = async () => {
      try {
        setError(null);

        const sessionsResponse = await active_sessions();
        if (sessionsResponse && sessionsResponse.data) {
          setSessions(sessionsResponse.data);
        } else {
          setSessions([]);
        }

        try {
          const studentsResponse = await getUsersbyRole("student");
          if (studentsResponse) {
            setStudents(studentsResponse);
          }
        } catch (studentError) {
          console.error("Can't get students:", studentError);
          setStudents([]);
        }
      } catch (error) {
        console.error("Error initializing data:", error);
        setError("Failed to initialize data: " + error.message);
        setSessions([]);
        setStudents([]);
      }
    };

    initializeData();
  }, []);

  const fetchAttendanceRecords = async (sessionId = selectedSession) => {
    if (!sessionId) return;
    
    try {
      setError(null);
      const response = await getSessionAttendance(sessionId);
      console.log('Attendance records response:', response);
      if (response && response.data) {
        setAttendanceRecords(response.data);
      } else {
        setAttendanceRecords([]);
      }
    } catch (error) {
      console.error('Error fetching attendance records:', error);
      setError('Failed to fetch attendance records: ' + error.message);
      setAttendanceRecords([]);
    }
  };

 const getAllAttendanceRecord = async () => {
  const response = await getAllAttendance();
  console.log('All attendance records from db:- ', response);
  if (response && response.data) {
    setAllAttendanceRecords(response.data);
  } else {
    setAllAttendanceRecords([]);
  }
 }

 useEffect(() => {
   getAllAttendanceRecord();
 }, []);

 useEffect(() => {
   if (selectedSession) {
     fetchAttendanceRecords(selectedSession);
   }
 }, [selectedSession]);


  const startAICamera = async () => {
    if (!selectedSession) {
      alert("Please select a session first");
      return;
    }

    try {
      setError(null);
      setShowCameraModal(true);
      setActiveMode("ai-camera");
      setIsVideoReady(false);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 15 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;

        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(() => {
            setIsVideoReady(true);
          }).catch((e) => {
            console.error("Error playing video:", e);
            setError("Failed to start video: " + e.message);
          });
        };
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setError("Unable to access camera: " + error.message);
      alert(
        "Unable to access camera. Please ensure camera permissions are granted."
      );
      setShowCameraModal(false);
      setActiveMode(null);
    }
  };

const startLiveRecognition = async () => {
    console.log("startLiveRecognition called with selectedSession:", selectedSession);
    
    if (!selectedSession) {
      alert("Please select a session first");
      return;
    }

    if (!videoRef.current) {
      alert("Please start the camera first");
      return;
    }

    // Check if video is ready
    if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
      alert("Video not ready yet. Please wait a moment and try again.");
      return;
    }

    // Stop any existing interval first
    if (intervalRef.current) {
      console.log("Clearing existing interval");
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // CRITICAL: Capture session ID IMMEDIATELY before any async operations
    const sessionIdToUse = selectedSession;
    console.log("Captured sessionIdToUse:", sessionIdToUse, "type:", typeof sessionIdToUse);

    try {
      setError(null);
      setProcessingStats({
        totalFrames: 0,
        recognizedFaces: 0,
        uniqueStudents: new Set(),
        avgConfidence: 0,
      });

      await startLiveRecognitionAPI(sessionIdToUse);
      
      // Set state first
      setIsLiveRecognition(true);

      // Use a longer delay to ensure state update
      setTimeout(() => {
        console.log("Starting frame processing interval with isLiveRecognition =", true);
        console.log("Refs check:", {
          video: videoRef.current,
          canvas: canvasRef.current,
        });
        console.log("Selected session at interval start:", selectedSession);
        
        // Capture session ID in closure
        const sessionId = selectedSession;
        
        // Define the process function inline to ensure it's captured correctly
        const doProcessing = async () => {
          console.log("=== PROCESSING TICK START ===");
          console.log("Session ID:", sessionId);
          console.log("Refs at tick:", {
            hasVideo: !!videoRef.current,
            hasCanvas: !!canvasRef.current,
            videoWidth: videoRef.current?.videoWidth,
            videoHeight: videoRef.current?.videoHeight,
          });
          
          if (!videoRef.current || !canvasRef.current) {
            console.log("Missing refs, skipping");
            return;
          }

          const canvas = canvasRef.current;
          const video = videoRef.current;

          if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.log("Video dimensions are 0, skipping");
            return;
          }

          console.log("Drawing to canvas...");
          const ctx = canvas.getContext("2d");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);

          console.log("Creating blob...");
          canvas.toBlob(
            async (blob) => {
              if (!blob) {
                console.error("Failed to create blob");
                return;
              }

              console.log("Blob created, size:", blob.size);

              try {
                const formData = new FormData();
                formData.append("image", blob, "frame.jpg");
                formData.append("session_id", sessionId);

                console.log("Calling processLiveFrame API with session_id:", sessionId);
                const result = await processLiveFrame(formData);

                console.log("API Response received:", result);

                if (result && result.status === "success" && result.data) {
                  const {
                    recognized_faces,
                    attendance_records,
                    total_faces_detected,
                  } = result.data;

                  console.log("Recognized faces:", recognized_faces?.length || 0);

                  if (recognized_faces && recognized_faces.length > 0) {
                    setRecognitionResults((prev) => [
                      ...recognized_faces,
                      ...prev.slice(0, 9),
                    ]);

                    setProcessingStats((prev) => {
                      const newUniqueStudents = new Set(prev.uniqueStudents);
                      recognized_faces.forEach((face) =>
                        newUniqueStudents.add(face.student_id)
                      );

                      const totalConfidence =
                        prev.avgConfidence * prev.recognizedFaces +
                        recognized_faces.reduce(
                          (sum, face) => sum + face.confidence * 100,
                          0
                        );
                      const newRecognizedFaces =
                        prev.recognizedFaces + recognized_faces.length;

                      return {
                        totalFrames: prev.totalFrames + 1,
                        recognizedFaces: newRecognizedFaces,
                        uniqueStudents: newUniqueStudents,
                        avgConfidence:
                          newRecognizedFaces > 0
                            ? totalConfidence / newRecognizedFaces
                            : 0,
                      };
                    });

                    if (attendance_records && attendance_records.length > 0) {
                      fetchAttendanceRecords();
                    }

                    showRecognitionNotification(recognized_faces);
                  }

                  setProcessingStats((prev) => ({
                    ...prev,
                    totalFrames: prev.totalFrames + 1,
                  }));
                }
              } catch (apiError) {
                console.error("API Error:", apiError);
              }
            },
            "image/jpeg",
            0.8
          );
        };
        
        // Create interval with inline function
        intervalRef.current = setInterval(() => {
          doProcessing().catch(err => {
            console.error("Error in doProcessing:", err);
          });
        }, 2000);
        
        console.log("Interval created with ID:", intervalRef.current);
      }, 1000);
    } catch (error) {
      console.error("Error starting live recognition:", error);
      setError("Failed to start live recognition: " + error.message);
      alert("Failed to start live recognition. Please try again.");
      setIsLiveRecognition(false);
    }
  };

  const stopLiveRecognition = async() => {
    setIsLiveRecognition(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
   if (selectedSession) {
    try {
      setError(null);
      
      
      const confirmMark = window.confirm(
        'Do you want to mark all unrecorded students as absent for this session?'
      );
      
      if (confirmMark) {
        const result = await markAbsentStudents(selectedSession);
        
        if (result && result.status === 'success') {
          const { newly_marked_absent, summary } = result.data;
          
          // Refresh attendance records
          await fetchAttendanceRecords(selectedSession);
          
          // Show success message
          alert(
            `Session finalized!\n\n` +
            `${newly_marked_absent} student(s) marked as absent\n` +
            `Total Present: ${summary.present_count}\n` +
            `Total Absent: ${summary.absent_count}\n` +
            `Attendance Rate: ${summary.attendance_rate}%`
          );
        }
      }
    } catch (error) {
      console.error('Error marking absent students:', error);
      setError('Failed to mark absent students: ' + error.message);
      // Don't show alert here as it might be annoying
      console.warn('Continuing despite error in marking absent students');
    }
  }
};

  const processCurrentFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !isLiveRecognition) {
      return;
    }

    try {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        return;
      }

      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            return;
          }

          try {
            const formData = new FormData();
            formData.append("image", blob, "frame.jpg");
            formData.append("session_id", selectedSession);

            const result = await processLiveFrame(formData);

            if (result && result.status === "success" && result.data) {
              const {
                recognized_faces,
                attendance_records,
                total_faces_detected,
              } = result.data;

              if (recognized_faces && recognized_faces.length > 0) {
                setRecognitionResults((prev) => [
                  ...recognized_faces,
                  ...prev.slice(0, 9),
                ]);

                setProcessingStats((prev) => {
                  const newUniqueStudents = new Set(prev.uniqueStudents);
                  recognized_faces.forEach((face) =>
                    newUniqueStudents.add(face.student_id)
                  );

                  const totalConfidence =
                    prev.avgConfidence * prev.recognizedFaces +
                    recognized_faces.reduce(
                      (sum, face) => sum + face.confidence * 100,
                      0
                    );
                  const newRecognizedFaces =
                    prev.recognizedFaces + recognized_faces.length;

                  return {
                    totalFrames: prev.totalFrames + 1,
                    recognizedFaces: newRecognizedFaces,
                    uniqueStudents: newUniqueStudents,
                    avgConfidence:
                      newRecognizedFaces > 0
                        ? totalConfidence / newRecognizedFaces
                        : 0,
                  };
                });

                if (attendance_records && attendance_records.length > 0) {
                  fetchAttendanceRecords();
                }

                showRecognitionNotification(recognized_faces);
              }

              setProcessingStats((prev) => ({
                ...prev,
                totalFrames: prev.totalFrames + 1,
              }));
            }
          } catch (apiError) {
            console.error("Error in API call:", apiError);
          }
        },
        "image/jpeg",
        0.8
      );
    } catch (error) {
      console.error("Error in processCurrentFrame:", error);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) {
      alert("Camera not ready");
      return;
    }

    try {
      setIsCapturing(true);
      setError(null);

      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        alert("Video not ready. Please wait for camera to initialize.");
        return;
      }

      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            alert("Failed to capture image");
            return;
          }

          try {
            const formData = new FormData();
            formData.append("image", blob, "capture.jpg");
            formData.append("session_id", selectedSession);

            const result = await processLiveFrame(formData);

            if (result && result.status === "success" && result.data) {
              const { recognized_faces, total_faces_detected } = result.data;

              if (recognized_faces && recognized_faces.length > 0) {
                fetchAttendanceRecords();
                alert(
                  `${recognized_faces.length} student(s) recognized and marked present!`
                );
              } else {
                alert(
                  `${
                    total_faces_detected || 0
                  } face(s) detected but none recognized. Students may not be registered in the system.`
                );
              }
            } else {
              alert("No faces detected in the captured image");
            }
          } catch (error) {
            console.error("Error processing captured image:", error);
            setError("Failed to process captured image: " + error.message);
            alert("Error processing image. Please try again.");
          }
        },
        "image/jpeg",
        0.9
      );
    } catch (error) {
      console.error("Error in capturePhoto:", error);
      setError("Capture error: " + error.message);
      alert("Error capturing photo. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const showRecognitionNotification = (recognitions) => {
    recognitions.forEach((recognition, index) => {
      setTimeout(() => {
        const notification = document.createElement("div");
        notification.className = "alert alert-success position-fixed";
        notification.style.cssText = `
          top: ${20 + index * 60}px;
          right: 20px;
          z-index: 9999;
          min-width: 300px;
          animation: slideInRight 0.5s ease-out;
        `;
        notification.innerHTML = `
          <strong>${recognition.student_name || recognition.name}</strong><br>
          <small>Confidence: ${(recognition.confidence * 100).toFixed(
            1
          )}% | ${new Date().toLocaleTimeString()}</small>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
          notification.remove();
        }, 4000);
      }, index * 500);
    });
  };

  const handleBatchUpload = async (files) => {
    if (!selectedSession) {
      alert("Please select a session first");
      return;
    }

    const formData = new FormData();
    formData.append("session_id", selectedSession);

    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    try {
      setIsCapturing(true);
      setError(null);

      const result = await batchFaceRecognition(formData);

      if (result && result.status === "success" && result.data) {
        const { attendance_records, processed_images, unique_students } =
          result.data;

        if (attendance_records && attendance_records.length > 0) {
          fetchAttendanceRecords();
        }

        alert(
          `Batch processing complete!\nProcessed: ${
            processed_images || files.length
          } images\nRecognized: ${unique_students || 0} unique students`
        );
      } else {
        alert("Batch processing completed but no students were recognized");
      }
    } catch (error) {
      console.error("Error in batch processing:", error);
      setError("Batch processing error: " + error.message);
      alert("Error processing images. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    try {
      stopLiveRecognition();

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      setActiveMode(null);
      setShowCameraModal(false);
      setIsVideoReady(false);
      setError(null);
    } catch (error) {
      console.error("Error stopping camera:", error);
      setError("Error stopping camera: " + error.message);
    }
  };

  const handleManualSubmit = async () => {
    const selectedStudent = students.find((s) => s.id == manualForm.student);
    const selectedSessionData = sessions.find(
      (s) => s.id == manualForm.session
    );

    if (!selectedStudent || !selectedSessionData) {
      alert("Please select both session and student");
      return;
    }

    const attendanceData = {
      session_id: selectedSessionData.id,
      attendances: [
        {
          student_id: selectedStudent.id,
          status: manualForm.status,
          notes: manualForm.notes,
        },
      ],
    };

    try {
      setError(null);
      await addManualAttendance(attendanceData);

      fetchAttendanceRecords();
      setShowManualForm(false);
      setManualForm({ session: "", student: "", status: "present", notes: "" });

      alert("Attendance added successfully!");
    } catch (error) {
      console.error("Error adding attendance:", error);
      setError("Failed to add attendance: " + error.message);
      alert("Failed to add attendance. Please try again.");
    }
  };

  const handleEditRecord = (recordId) => {
    const record = attendanceRecords.find((r) => r.id === recordId);
    if (record) {
      setEditingRecordId(recordId);
      setEditForm({
        status: record.status,
        notes: record.notes || "",
      });
      setShowEditForm(true);
    }
  };

  const handleEditSubmit = async () => {
    try {
      setError(null);
      await updateAttendance(editingRecordId, editForm);

      fetchAttendanceRecords();
      setShowEditForm(false);
      setEditingRecordId(null);
      setEditForm({ status: "present", notes: "" });

      alert("Attendance record updated successfully!");
    } catch (error) {
      console.error("Error updating record:", error);
      setError("Failed to update record: " + error.message);
      alert("Failed to update record. Please try again.");
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (
      window.confirm("Are you sure you want to delete this attendance record?")
    ) {
      try {
        setError(null);
        await deleteAttendance(recordId);

        fetchAttendanceRecords();
        alert("Attendance record deleted successfully!");
      } catch (error) {
        console.error("Error deleting record:", error);
        setError("Failed to delete record: " + error.message);
        alert("Failed to delete record. Please try again.");
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "present":
        return <Check size={16} className="text-success" />;
      case "late":
        return <Clock size={16} className="text-warning" />;
      case "absent":
        return <UserX size={16} className="text-danger" />;
      default:
        return null;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "present":
        return "badge bg-success";
      case "late":
        return "badge bg-warning text-dark";
      case "absent":
        return "badge bg-danger";
      default:
        return "badge bg-secondary";
    }
  };

  const getMethodBadgeClass = (method) => {
    switch (method) {
      case "ml":
        return "badge bg-primary";
      case "manual":
        return "badge bg-secondary";
      default:
        return "badge bg-light text-dark";
    }
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case "ml":
        return <Brain size={14} />;
      case "manual":
        return <UserPlus size={14} />;
      default:
        return <Users size={14} />;
    }
  };

  const filteredRecords = selectedSession
    ? attendanceRecords.filter((r) => r.session_id == selectedSession)
    : attendanceRecords;

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Something went wrong!</h4>
          <p>{error}</p>
          <hr />
          <button
            className="btn btn-outline-danger"
            onClick={() => {
              setError(null);
              window.location.reload();
            }}
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  if (showManualForm) {
    return (
      <>
        <div className="d-flex flex-row gap-3 mb-4">
          <button
            className="btn btn-light"
            onClick={() => setShowManualForm(false)}
          >
            ← Back
          </button>
          <h2>Add Attendance Record</h2>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Session</label>
                <select
                  value={manualForm.session}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, session: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="">Select session...</option>
                  {sessions.map((session) => (
                    <option key={session.id} value={session.id}>
                      {session.subject.name} - {session.session_type} (
                      {session.date} at {session.start_time})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Student</label>
                <select
                  value={manualForm.student}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, student: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="">Select student...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.first_name} {student.last_name} (
                      {student.student_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Status</label>
                <select
                  value={manualForm.status}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, status: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Notes (Optional)
                </label>
                <textarea
                  value={manualForm.notes}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, notes: e.target.value })
                  }
                  className="form-control"
                  rows="3"
                  placeholder="Any additional notes..."
                />
              </div>
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleManualSubmit} className="btn btn-primary">
                Add Attendance
              </button>
              <button
                onClick={() => setShowManualForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (showEditForm) {
    return (
      <>
        <div className="d-flex flex-row gap-3 mb-4">
          <button
            className="btn btn-light"
            onClick={() => {
              setShowEditForm(false);
              setEditingRecordId(null);
            }}
          >
            ← Back
          </button>
          <h2>Edit Attendance Record</h2>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm({ ...editForm, notes: e.target.value })
                  }
                  className="form-control"
                  rows="3"
                  placeholder="Any additional notes..."
                />
              </div>
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleEditSubmit} className="btn btn-primary">
                Update Attendance
              </button>
              <button
                onClick={() => {
                  setShowEditForm(false);
                  setEditingRecordId(null);
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>AI-Powered Attendance System</h2>
        <div className="d-flex gap-2 flex-wrap">
          {/* <button className="btn btn-primary" onClick={startAICamera}>
            <Brain size={16} className="me-1" />
            AI Camera
          </button> */}
          <button
            className={`btn ${
              isLiveRecognition ? "btn-danger" : "btn-warning"
            }`}
            onClick={
              isLiveRecognition
                ? stopLiveRecognition
                : () => {
                    if (!showCameraModal) {
                      startAICamera().then(() => {
                        setTimeout(() => startLiveRecognition(), 1500);
                      });
                    } else {
                      startLiveRecognition();
                    }
                  }
            }
            disabled={!selectedSession || isCapturing}
          >
            {isLiveRecognition ? (
              <Square size={16} className="me-1" />
            ) : (
              <Play size={16} className="me-1" />
            )}
            {isLiveRecognition ? "Stop Live" : "Start Live"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="d-none"
            onChange={(e) => handleBatchUpload(e.target.files)}
          />
          <button
            className="btn btn-info"
            onClick={() => fileInputRef.current?.click()}
            disabled={isCapturing}
          >
            <Upload size={16} className="me-1" />
            Batch Upload
          </button>
          <button
            className="btn btn-success"
            onClick={() => setShowManualForm(true)}
          >
            <UserPlus size={16} className="me-1" />
            Manual Entry
          </button>
        </div>
      </div>

      {isLiveRecognition && (
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card bg-primary text-white">
              <div className="card-body text-center">
                <h5>{processingStats.totalFrames}</h5>
                <small>Frames Processed</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body text-center">
                <h5>{processingStats.recognizedFaces}</h5>
                <small>Faces Detected</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body text-center">
                <h5>{processingStats.uniqueStudents.size}</h5>
                <small>Unique Students</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-warning text-dark">
              <div className="card-body text-center">
                <h5>{processingStats.avgConfidence.toFixed(1)}%</h5>
                <small>Avg Confidence</small>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-end">
            <div className="col-md-8">
              <label className="form-label fw-semibold">Active Session</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="form-select"
              >
                <option value="">All Sessions</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.subject.name} - {session.session_type} (
                    {session.date} at {session.start_time})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4 text-end">
              {selectedSession && (
                <span className="badge bg-info">
                  <Zap size={14} className="me-1" />
                  AI Ready
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {recognitionResults.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">
            <h6 className="mb-0">
              <Brain className="me-2" size={16} />
              Recent AI Recognitions
            </h6>
          </div>
          <div className="card-body">
            <div className="row">
              {recognitionResults.slice(0, 6).map((result, index) => (
                <div key={index} className="col-md-4 mb-2">
                  <div className="border rounded p-2">
                    <div className="d-flex justify-content-between">
                      <small className="fw-bold">
                        {result.student_name || result.name}
                      </small>
                      <small className="text-success">
                        {((result.confidence || 0) * 100).toFixed(1)}%
                      </small>
                    </div>
                    <small className="text-muted">
                      {new Date().toLocaleTimeString()}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showCameraModal && (
        <div
          className="modal d-block"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 9999,
          }}
        >
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title">
                  <Brain className="me-2" size={20} />
                  AI Face Recognition System
                  {isLiveRecognition && (
                    <span className="badge bg-success ms-2 animate-pulse">
                      LIVE
                    </span>
                  )}
                </h5>
                <button
                  onClick={stopCamera}
                  className="btn-close btn-close-white"
                ></button>
              </div>

              <div
                className="modal-body text-center p-0"
                style={{ background: "#000" }}
              >
                <div style={{ position: "relative", display: "inline-block" }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="border-0"
                    style={{
                      maxWidth: "100%",
                      height: "auto",
                      maxHeight: "70vh",
                    }}
                    onError={(e) => {
                      console.error("Video error:", e);
                      setError("Video playback error");
                    }}
                  />
                  <canvas ref={canvasRef} style={{ display: "none" }} />

                  {isCapturing && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: "rgba(0,0,0,0.7)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                      }}
                    >
                      <div className="text-center">
                        <div className="spinner-border text-primary mb-3"></div>
                        <p className="fw-semibold">AI Processing...</p>
                        <small>
                          Analyzing faces and matching with database
                        </small>
                      </div>
                    </div>
                  )}

                  {isLiveRecognition && (
                    <div
                      style={{
                        position: "absolute",
                        top: "10px",
                        left: "10px",
                        right: "10px",
                        pointerEvents: "none",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="badge bg-success bg-opacity-75 p-2">
                          <div className="d-flex align-items-center">
                            <div
                              className="spinner-grow spinner-grow-sm me-2"
                              style={{ width: "0.5rem", height: "0.5rem" }}
                            ></div>
                            LIVE AI RECOGNITION
                          </div>
                        </div>
                        <div className="badge bg-info bg-opacity-75 p-2">
                          Students: {processingStats.uniqueStudents.size}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer justify-content-center bg-light">
                <button
                  onClick={capturePhoto}
                  disabled={isCapturing}
                  className="btn btn-success me-2"
                >
                  <Camera size={16} className="me-1" />
                  {isCapturing ? "Processing..." : "Capture Photo"}
                </button>
                {!isLiveRecognition ? (
                  <button
                    onClick={startLiveRecognition}
                    className="btn btn-warning me-2"
                    disabled={!isVideoReady}
                  >
                    <Play size={16} className="me-1" />
                    {isVideoReady
                      ? "Start Live Recognition"
                      : "Initializing..."}
                  </button>
                ) : (
                  <button
                    onClick={stopLiveRecognition}
                    className="btn btn-warning me-2"
                  >
                    <Square size={16} className="me-1" />
                    Stop Live Recognition
                  </button>
                )}
                <button onClick={stopCamera} className="btn btn-danger">
                  <X size={16} className="me-1" />
                  Close Camera
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th scope="col">No</th>
              <th scope="col">Student</th>
              <th scope="col">Session</th>
              <th scope="col">Status</th>
              <th scope="col">Method</th>
              <th scope="col">Confidence</th>
              <th scope="col">Time</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allAttendanceRecords && allAttendanceRecords.length > 0 ? (
              allAttendanceRecords.map((record, index) => (
                <tr
                  key={record.attendance_id || record.id || index} // Fix 1: Add unique key
                  className={
                    record.capture_method === "ml"
                      ? "table-success table-success-subtle"
                      : ""
                  }
                >
                  <td>{index + 1}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="avatar me-2">
                        <div
                          className={`rounded-circle d-flex align-items-center justify-content-center text-white ${
                            record.capture_method === "ml"
                              ? "bg-success"
                              : "bg-primary"
                          }`}
                          style={{
                            width: "32px",
                            height: "32px",
                            fontSize: "14px",
                          }}
                        >
                          {record.capture_method === "ml" ? (
                            <Brain size={16} />
                          ) : (
                            `${record.first_name?.[0] || ""}${
                              record.last_name?.[0] || ""
                            }`
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="fw-semibold">
                          {record.first_name} {record.last_name}
                        </div>
                        <small className="text-muted">{record.username}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {/* Fix 2: Properly render session object */}
                    <div>
                      <span className="badge bg-info text-dark d-block mb-1">
                        {record.session?.session_name || "N/A"}
                      </span>
                      <small className="text-muted">
                        {record.session?.date} at {record.session?.start_time}
                      </small>
                    </div>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(record.status)}>
                      {getStatusIcon(record.status)}
                      <span className="ms-1">
                        {record.status.charAt(0).toUpperCase() +
                          record.status.slice(1)}
                      </span>
                    </span>
                  </td>
                  <td>
                    <span
                      className={getMethodBadgeClass(record.capture_method)}
                    >
                      {getMethodIcon(record.capture_method)}
                      <span className="ms-1">
                        {record.capture_method === "ml"
                          ? "AI Recognition"
                          : "Manual"}
                      </span>
                    </span>
                  </td>
                  <td>
                    {record.confidence_score ? (
                      <div>
                        <span className="text-success fw-semibold">
                          {Math.floor(
                            typeof record.confidence_score === "number"
                              ? record.confidence_score * 100
                              : parseFloat(record.confidence_score) * 100
                          )}
                          %
                        </span>

                        <div
                          className="progress mt-1"
                          style={{ height: "4px" }}
                        >
                          <div
                            className="progress-bar bg-success"
                            style={{
                              width: `${
                                typeof record.confidence_score === "number"
                                  ? record.confidence_score * 100
                                  : parseFloat(record.confidence_score) * 100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    <small className="text-muted">
                      {record.marked_at
                        ? new Date(record.marked_at).toLocaleString()
                        : new Date().toLocaleString()}
                    </small>
                  </td>
                  <td>
                    <div className="btn-group" role="group">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() =>
                          handleEditRecord(record.attendance_id || record.id)
                        }
                        title="Edit record"
                      >
                        <PencilIcon size={14} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() =>
                          handleDeleteRecord(record.attendance_id || record.id)
                        }
                        title="Delete record"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  <div className="text-muted">
                    <Brain
                      size={48}
                      className="d-block mx-auto mb-2 text-muted"
                    />
                    No attendance records found
                    <br />
                    <small>
                      {selectedSession
                        ? "No records for this session yet"
                        : "Start AI recognition to automatically detect and mark attendance"}
                    </small>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredRecords && filteredRecords.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="text-success">
                  {filteredRecords.filter((r) => r.status === "present").length}
                </h5>
                <small>Present</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="text-warning">
                  {filteredRecords.filter((r) => r.status === "late").length}
                </h5>
                <small>Late</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="text-danger">
                  {filteredRecords.filter((r) => r.status === "absent").length}
                </h5>
                <small>Absent</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="text-primary">
                  {
                    filteredRecords.filter((r) => r.capture_method === "ml")
                      .length
                  }
                </h5>
                <small>AI Detected</small>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredRecords && filteredRecords.length > 0 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Showing {filteredRecords.length} record
            {filteredRecords.length !== 1 ? "s" : ""}
            {selectedSession && " for selected session"}
          </small>
        </div>
      )}

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .table-success-subtle {
          background-color: rgba(25, 135, 84, 0.1) !important;
        }

        .progress {
          border-radius: 2px;
        }

        .modal-content {
          border: none;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .card {
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          transition: box-shadow 0.15s ease-in-out;
        }

        .card:hover {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}