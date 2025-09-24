// AddStudent.jsx - โค้ดเต็มที่แก้ไขแล้ว
import React, { useState, useEffect, useRef } from 'react';
import { 
  UserPlus, Save, X, Eye, EyeOff, 
  AlertTriangle, CheckCircle, ArrowLeft, Camera, User
} from 'lucide-react';
import './../App.css';

const AddStudentPage = ({ onBack }) => {
  const [loading, setLoading] = useState(false);
  const [homeroomTeachers, setHomeroomTeachers] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // เพิ่ม ref สำหรับ file input
  const fileInputRef = useRef(null);

  // Form data state
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    grade: '',
    classroom: '',
    homeroom_teacher: '',
    student_id: '',
    rfid_card_id: '',
    username: '',
    password: '',
    face_image: null
  });

  // Form errors state
  const [errors, setErrors] = useState({});

  // ตัวเลือกเพศ
  const genderOptions = [
    { value: 'M', label: 'ชาย' },
    { value: 'F', label: 'หญิง' }
  ];

  // ตัวเลือกชั้นเรียน
  const gradeOptions = [
    { value: '1', label: 'ประถมศึกษาปีที่ 1' },
    { value: '2', label: 'ประถมศึกษาปีที่ 2' },
    { value: '3', label: 'ประถมศึกษาปีที่ 3' },
    { value: '4', label: 'ประถมศึกษาปีที่ 4' },
    { value: '5', label: 'ประถมศึกษาปีที่ 5' },
    { value: '6', label: 'ประถมศึกษาปีที่ 6' }
  ];

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

  // Fetch homeroom teachers
  const fetchHomeroomTeachers = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/users/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Filter only homeroom teachers
        const teachers = data.filter(user => user.role === 'homeroom_teacher');
        setHomeroomTeachers(teachers);
      } else {
        showNotification('error', 'ไม่สามารถดึงข้อมูลครูประจำชั้นได้');
      }
    } catch (error) {
      console.error('Error fetching homeroom teachers:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการดึงข้อมูลครู');
    }
  };

  useEffect(() => {
    fetchHomeroomTeachers();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // แก้ไขฟังก์ชัน Handle file upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showNotification('error', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น (.jpg, .png, .gif)');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showNotification('error', 'ขนาดไฟล์ต้องไม่เกิน 5MB');
        return;
      }

      console.log('Selected file:', file.name, file.size, file.type); // Debug log

      setSelectedImage(file);
      setFormData(prev => ({
        ...prev,
        face_image: file
      }));

      // Create image preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        console.log('Image preview created'); // Debug log
      };
      reader.readAsDataURL(file);
    }
  };

  // แก้ไขฟังก์ชัน Remove selected image
  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setFormData(prev => ({
      ...prev,
      face_image: null
    }));
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'กรุณากรอกชื่อ';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'กรุณากรอกนามสกุล';
    }

    if (!formData.gender) {
      newErrors.gender = 'กรุณาเลือกเพศ';
    }

    if (!formData.grade) {
      newErrors.grade = 'กรุณาเลือกชั้นเรียน';
    }

    if (!formData.classroom.trim()) {
      newErrors.classroom = 'กรุณากรอกห้อง';
    }

    if (!formData.homeroom_teacher) {
      newErrors.homeroom_teacher = 'กรุณาเลือกครูประจำชั้น';
    }

    if (!formData.student_id.trim()) {
      newErrors.student_id = 'กรุณากรอกรหัสนักเรียน';
    }

    if (!formData.rfid_card_id.trim()) {
      newErrors.rfid_card_id = 'กรุณากรอกรหัสบัตร RFID';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'กรุณากรอก Username';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'กรุณากรอกรหัสผ่าน';
    } 

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // แก้ไข Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      showNotification('error', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        setLoading(false);
        return;
      }

      // Prepare form data for submission
      const submitData = new FormData();
      
      // Add text fields
      Object.keys(formData).forEach(key => {
        if (key !== 'face_image' && formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      // Add image file if selected
      if (formData.face_image && formData.face_image instanceof File) {
        submitData.append('face_image', formData.face_image);
        console.log('Adding image to FormData:', formData.face_image.name); // Debug log
      }

      // Debug: Log FormData contents
      for (let pair of submitData.entries()) {
        console.log('FormData:', pair[0], pair[1]);
      }

      const response = await fetch('http://127.0.0.1:8000/students/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type header when sending FormData
        },
        body: submitData
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Success response:', result); // Debug log
        showNotification('success', 'เพิ่มนักเรียนใหม่สำเร็จ!');
        
        // Reset form after successful submission
        setTimeout(() => {
          resetForm();
          if (onBack) onBack();
        }, 2000);
        
      } else {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        
        if (response.status === 400) {
          // Handle validation errors
          let errorMessage = 'ข้อมูลที่กรอกไม่ถูกต้อง';
          
          if (errorData.student_id) {
            errorMessage = 'รหัสนักเรียนนี้มีอยู่แล้ว';
          } else if (errorData.rfid_card_id) {
            errorMessage = 'รหัสบัตร RFID นี้มีอยู่แล้ว';
          } else if (errorData.username) {
            errorMessage = 'Username นี้มีผู้ใช้แล้ว';
          } else if (errorData.non_field_errors) {
            errorMessage = errorData.non_field_errors.join(', ');
          } else if (errorData.face_image) {
            errorMessage = `ปัญหาการอัปโหลดรูปภาพ: ${errorData.face_image.join(', ')}`;
          }
          
          showNotification('error', errorMessage);
        } else if (response.status === 401) {
          showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        } else if (response.status === 403) {
          showNotification('error', 'คุณไม่มีสิทธิ์ในการเพิ่มนักเรียน');
        } else {
          showNotification('error', `ไม่สามารถเพิ่มนักเรียนได้ (${response.status})`);
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      gender: '',
      grade: '',
      classroom: '',
      homeroom_teacher: '',
      student_id: '',
      rfid_card_id: '',
      username: '',
      password: '',
      face_image: null
    });
    setErrors({});
    removeImage();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <UserPlus size={24} />
                เพิ่มนักเรียน
              </h1>
              {onBack && (
                <button 
                  onClick={onBack}
                  className="text-white hover:text-gray-200 flex items-center gap-2 px-3 py-1 rounded hover:bg-orange-600"
                >
                  <ArrowLeft size={16} />
                  กลับ
                </button>
              )}
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 space-y-4">
            {/* ข้อมูลนักเรียน */}
            <div>
              <h2 className="text-lg font-semibold mb-3 text-orange-600 border-b border-orange-200 pb-1">
                ข้อมูลนักเรียน
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    <User size={14} className="inline mr-1" />
                    ชื่อ *
                  </label>
                  <input 
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    placeholder="กรอกชื่อ"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.first_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.first_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    <User size={14} className="inline mr-1" />
                    นามสกุล *
                  </label>
                  <input 
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    placeholder="กรอกนามสกุล"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.last_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.last_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    เพศ *
                  </label>
                  <select 
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.gender ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  >
                    <option value="">เลือกเพศ</option>
                    {genderOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.gender && (
                    <p className="text-red-500 text-xs mt-1">{errors.gender}</p>
                  )}
                </div>

                {/* Grade */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    ชั้นเรียน *
                  </label>
                  <select 
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.grade ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  >
                    <option value="">เลือกชั้นเรียน</option>
                    {gradeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.grade && (
                    <p className="text-red-500 text-xs mt-1">{errors.grade}</p>
                  )}
                </div>

                {/* Classroom */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    ห้อง *
                  </label>
                  <input 
                    type="text"
                    name="classroom"
                    value={formData.classroom}
                    onChange={handleInputChange}
                    placeholder="เช่น 1, 2, 3"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.classroom ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.classroom && (
                    <p className="text-red-500 text-xs mt-1">{errors.classroom}</p>
                  )}
                </div>

                {/* Homeroom Teacher */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    ครูประจำชั้น *
                  </label>
                  <select 
                    name="homeroom_teacher"
                    value={formData.homeroom_teacher}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.homeroom_teacher ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  >
                    <option value="">เลือกครูประจำชั้น</option>
                    {homeroomTeachers.map(teacher => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.first_name} {teacher.last_name}
                      </option>
                    ))}
                  </select>
                  {errors.homeroom_teacher && (
                    <p className="text-red-500 text-xs mt-1">{errors.homeroom_teacher}</p>
                  )}
                </div>

                {/* Student ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    รหัสนักเรียน *
                  </label>
                  <input 
                    type="text"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleInputChange}
                    placeholder="กรอกรหัสนักเรียน"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.student_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.student_id && (
                    <p className="text-red-500 text-xs mt-1">{errors.student_id}</p>
                  )}
                </div>

                {/* RFID Card ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    รหัสบัตร RFID *
                  </label>
                  <input 
                    type="text"
                    name="rfid_card_id"
                    value={formData.rfid_card_id}
                    onChange={handleInputChange}
                    placeholder="กรอกรหัสบัตร RFID"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.rfid_card_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.rfid_card_id && (
                    <p className="text-red-500 text-xs mt-1">{errors.rfid_card_id}</p>
                  )}
                </div>
              </div>
            </div>

            {/* ข้อมูลบัญชีผู้ใช้ */}
            <div>
              <h2 className="text-lg font-semibold mb-3 text-orange-600 border-b border-orange-200 pb-1">
                ข้อมูลบัญชีผู้ใช้
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    <UserPlus size={14} className="inline mr-1" />
                    Username *
                  </label>
                  <input 
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="กรอก Username"
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.username ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {errors.username && (
                    <p className="text-red-500 text-xs mt-1">{errors.username}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    รหัสผ่าน *
                  </label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="กรอกรหัสผ่าน"
                      className={`w-full px-3 py-2 pr-10 border rounded focus:outline-none focus:border-orange-400 ${
                        errors.password ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}
                </div>
              </div>
            </div>

            {/* รูปภาพใบหน้า - ส่วนที่แก้ไขแล้ว */}
            <div>
              <h2 className="text-lg font-semibold mb-3 text-orange-600 border-b border-orange-200 pb-1">
                รูปภาพใบหน้า (สำหรับระบบตรวจจับ)
              </h2>
              
              <div className="max-w-md mx-auto">
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors">
                    <Camera className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-gray-600 mb-3 text-sm">อัปโหลดรูปภาพใบหน้าสำหรับระบบตรวจจับ</p>
                    
                    <label 
                      htmlFor="face_image_input"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 cursor-pointer transition-colors"
                    >
                      <Camera size={16} />
                      เลือกรูปภาพ
                    </label>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="face_image_input"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      disabled={loading}
                    />
                    
                    <p className="text-xs text-gray-500 mt-2">
                      รองรับไฟล์: JPG, PNG, GIF (ขนาดไม่เกิน 5MB)
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      รูปภาพควรเป็นใบหน้าที่ชัดเจน สำหรับระบบยืนยันตัวตน
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Face Image Preview"
                        className="w-40 h-40 object-cover rounded-lg border-2 border-orange-300 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors shadow-sm"
                        disabled={loading}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        รูปภาพใบหน้าที่เลือก
                      </p>
                      <p className="text-xs text-gray-500 mb-3">
                        {selectedImage?.name} ({(selectedImage?.size / 1024).toFixed(1)} KB)
                      </p>
                      
                      <label 
                        htmlFor="face_image_input_change"
                        className="inline-flex items-center gap-1 px-3 py-1 text-sm text-orange-600 border border-orange-600 rounded hover:bg-orange-50 cursor-pointer transition-colors"
                      >
                        <Camera size={14} />
                        เปลี่ยนรูปภาพ
                      </label>
                      
                      <input
                        type="file"
                        id="face_image_input_change"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}
              </div>
              
             
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button 
                onClick={resetForm}
                className="px-6 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-2"
                disabled={loading}
              >
                <X size={16} />
                ยกเลิก
              </button>
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className={`px-8 py-2 rounded font-medium text-white transition-colors flex items-center gap-2 ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    กำลังบันทึก...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    บันทึกข้อมูล
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {notification.show && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-lg shadow-lg max-w-sm min-w-80 transform transition-all duration-300 ease-in-out ${
          notification.show ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        } ${
          notification.type === 'success' 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        }`}>
          <div className="flex items-center gap-3">
            {notification.type === 'success' ? (
              <CheckCircle size={20} className="flex-shrink-0" />
            ) : (
              <AlertTriangle size={20} className="flex-shrink-0" />
            )}
            <p className="text-sm font-medium flex-1">{notification.message}</p>
            <button
              onClick={() => setNotification({ show: false, type: '', message: '' })}
              className="flex-shrink-0 text-white hover:text-gray-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddStudentPage;