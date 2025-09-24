// AddUserPage.jsx
import React, { useState, useEffect } from 'react';
import { UserPlus, User, Key, Users, AlertTriangle, CheckCircle, Save, X, Eye, EyeOff } from 'lucide-react';
import './../App.css';
const AddUserPage = ({ onUserAdded }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    role: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [adminCount, setAdminCount] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [errors, setErrors] = useState({});

  const roleOptions = [
    { value: '', label: 'เลือกตำแหน่ง' },
    { value: 'admin', label: 'ผู้ดูแลระบบ' },
    { value: 'discipline_teacher', label: 'ครูฝ่ายปกครอง' },
    { value: 'homeroom_teacher', label: 'ครูประจำชั้น' },
    { value: 'duty_teacher', label: 'ครูเวรประจำวัน' },
  ];

  // Fetch the admin count when the component mounts
  useEffect(() => {
    const fetchAdminCount = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/admin-count/', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access')}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setAdminCount(data.count);
        } else {
          console.error('Failed to fetch admin count:', response.status);
          setAdminCount(0);
        }
      } catch (error) {
        console.error('Error fetching admin count:', error);
        setAdminCount(0);
      }
    };

    fetchAdminCount();
  }, []);

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });

    // Auto hide after 4 seconds
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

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

    // Clear notification when user starts typing
    if (notification.show) {
      setNotification({ show: false, type: '', message: '' });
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

    if (!formData.username.trim()) {
      newErrors.username = 'กรุณากรอก Username';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'กรุณากรอกรหัสผ่าน';
    }

    if (!formData.role) {
      newErrors.role = 'กรุณาเลือกตำแหน่ง';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      username: '',
      password: '',
      role: ''
    });
    setErrors({});
    setShowPassword(false);
  };

  const handleSubmit = async () => {
    // Enhanced validation
    if (!validateForm()) {
      showNotification('error', 'กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }

    // Prevent creating more than 2 admin accounts
    if (formData.role === 'admin' && adminCount >= 2) {
      showNotification('error', 'สามารถสร้างบัญชีผู้ดูแลระบบได้เพียง 2 บัญชีเท่านั้น');
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('access');
      if (!token) {
        throw new Error('กรุณาเข้าสู่ระบบใหม่');
      }

      const submitData = {
        username: formData.username.trim(),
        password: formData.password,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        role: formData.role
      };

      const response = await fetch('http://127.0.0.1:8000/users/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      let responseData;
      try {
        responseData = await response.json();
      } catch (parseError) {
        responseData = {};
      }

      if (!response.ok) {
        if (response.status === 400 && responseData.username) {
          throw new Error('ชื่อผู้ใช้นี้มีอยู่แล้ว');
        } else if (response.status === 401) {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          throw new Error('กรุณาเข้าสู่ระบบใหม่');
        } else if (response.status === 403) {
          throw new Error('คุณไม่มีสิทธิ์ในการเพิ่มผู้ใช้');
        } else {
          throw new Error('ไม่สามารถเพิ่มผู้ใช้ได้');
        }
      }

      // Success
      showNotification('success', 'เพิ่มผู้ใช้สำเร็จ!');

      // Update admin count if we just added an admin user
      if (formData.role === 'admin') {
        setAdminCount(prev => prev + 1);
      }

      // Reset form
      resetForm();

      // Call callback if provided
      if (onUserAdded) {
        onUserAdded(responseData);
      }

    } catch (error) {
      showNotification('error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-orange-500 text-white py-4 px-6">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <UserPlus size={24} />
              เพิ่มผู้ใช้งานระบบ
            </h1>
          </div>

          <div className="p-6 space-y-4">
            {/* ข้อมูลผู้ใช้และบัญชี */}
            <div>
              <h2 className="text-lg font-semibold mb-3 text-orange-600 border-b border-orange-200 pb-1">
                ข้อมูลผู้ใช้และบัญชี
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.first_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading}
                    placeholder="กรอกชื่อ"
                  />
                  {errors.first_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
                  )}
                </div>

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
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.last_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading}
                    placeholder="กรอกนามสกุล"
                  />
                  {errors.last_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    <Users size={14} className="inline mr-1" />
                    ตำแหน่ง *
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.role ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading}
                  >
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value} disabled={option.value === ''}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.role && (
                    <p className="text-red-500 text-xs mt-1">{errors.role}</p>
                  )}
                </div>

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
                    className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-orange-400 ${
                      errors.username ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading}
                    placeholder="กรอก Username"
                  />
                  {errors.username && (
                    <p className="text-red-500 text-xs mt-1">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    <Key size={14} className="inline mr-1" />
                    รหัสผ่าน *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 pr-10 border rounded focus:outline-none focus:border-orange-400 ${
                        errors.password ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={isLoading}
                      placeholder="กรอกรหัสผ่าน"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}
                </div>
              </div>

              {/* Admin Count Notice */}
              {formData.role === 'admin' && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg max-w-md">
                  <p className="text-sm text-blue-800">
                    <strong>หมายเหตุ:</strong> จำนวนผู้ดูแลระบบปัจจุบัน: {adminCount}/2
                  </p>
                  {adminCount >= 2 && (
                    <p className="text-xs text-red-600 mt-1">
                      ไม่สามารถสร้างบัญชีผู้ดูแลระบบเพิ่มได้
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button 
                onClick={resetForm}
                className="px-6 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-2"
                disabled={isLoading}
              >
                <X size={16} />
                ยกเลิก
              </button>
              <button
                onClick={handleSubmit}
                disabled={isLoading || (formData.role === 'admin' && adminCount >= 2)}
                className={`px-8 py-2 rounded font-medium text-white transition-colors flex items-center gap-2 ${
                  isLoading || (formData.role === 'admin' && adminCount >= 2)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                {isLoading ? (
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

export default AddUserPage;