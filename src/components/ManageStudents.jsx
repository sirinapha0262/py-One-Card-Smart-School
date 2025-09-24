//ManageStudents.jsx
import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Edit, Trash2, Search, Eye, AlertTriangle, 
  CheckCircle, X, Save, User, Key, ChevronLeft, ChevronRight, EyeOff, Camera, UserPlus,
  Download, Filter, RefreshCw
} from 'lucide-react';
import './../App.css';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [homeroomTeachers, setHomeroomTeachers] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    grade: '',
    classroom: '',
    homeroom_teacher: ''
  });
  
  // Modal states
  const [editModal, setEditModal] = useState({ show: false, student: null });
  const [deleteModal, setDeleteModal] = useState({ show: false, student: null });
  const [viewModal, setViewModal] = useState({ show: false, student: null });
  
  // Show password toggle
  const [showPassword, setShowPassword] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Edit form data
  const [editForm, setEditForm] = useState({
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

  const genderOptions = [
    { value: 'M', label: 'ชาย' },
    { value: 'F', label: 'หญิง' }
  ];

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
      if (!token) return;

      const response = await fetch('http://127.0.0.1:8000/users/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const teachers = data.filter(user => user.role === 'homeroom_teacher');
        setHomeroomTeachers(teachers);
      }
    } catch (error) {
      console.error('Error fetching homeroom teachers:', error);
    }
  };

  // Fetch students from API
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Build query parameters
      const queryParams = new URLSearchParams();
      if (filters.grade) queryParams.append('grade', filters.grade);
      if (filters.classroom) queryParams.append('classroom', filters.classroom);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/students/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(Array.isArray(data) ? data : []);
      } else if (response.status === 401) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
      } else {
        showNotification('error', 'ไม่สามารถดึงข้อมูลนักเรียนได้');
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchHomeroomTeachers();
  }, [filters, searchTerm]);

  // Export CSV function
  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Build query parameters for export
      const queryParams = new URLSearchParams();
      if (filters.grade) queryParams.append('grade', filters.grade);
      if (filters.classroom) queryParams.append('classroom', filters.classroom);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/students/export/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
      } else {
        // Fallback: สร้าง CSV จากข้อมูลที่มี
        exportToCSV(filteredStudents);
      }
    } catch (error) {
      console.error('Export error:', error);
      // Fallback: สร้าง CSV จากข้อมูลที่มี
      exportToCSV(filteredStudents);
    }
  };

  // Fallback CSV export function
  const exportToCSV = (data) => {
    const headers = [
      'รหัสนักเรียน',
      'ชื่อ',
      'นามสกุล',
      'เพศ',
      'ชั้นเรียน',
      'ห้อง',
      'Username',
      'RFID Card ID',
      'ครูประจำชั้น',
      'คะแนนพฤติกรรม',
      'วันที่สร้าง'
    ];

    const csvContent = [
      '\ufeff' + headers.join(','), // BOM for UTF-8
      ...data.map(student => [
        student.student_id || '',
        student.first_name || '',
        student.last_name || '',
        student.gender === 'M' ? 'ชาย' : student.gender === 'F' ? 'หญิง' : '',
        student.grade ? `ป.${student.grade}` : '',
        student.classroom || '',
        student.user_username || student.username || '',
        student.rfid_card_id || '',
        getTeacherName(student.homeroom_teacher),
        student.behavior_score || '100',
        student.created_at ? new Date(student.created_at).toLocaleDateString('th-TH') : ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      grade: '',
      classroom: '',
      homeroom_teacher: ''
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Filter students based on search term and filters
  const filteredStudents = students.filter(student => {
    const matchesSearch = !searchTerm || (
      student.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.user_username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const matchesGrade = !filters.grade || student.grade === filters.grade;
    const matchesClassroom = !filters.classroom || student.classroom?.toLowerCase().includes(filters.classroom.toLowerCase());
    const matchesTeacher = !filters.homeroom_teacher || student.homeroom_teacher?.toString() === filters.homeroom_teacher;

    return matchesSearch && matchesGrade && matchesClassroom && matchesTeacher;
  });

  // Get unique classrooms for filter
  const getUniqueClassrooms = () => {
    const classrooms = [...new Set(students.map(student => student.classroom).filter(Boolean))];
    return classrooms.sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentStudents = filteredStudents.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  // Open view modal
  const openViewModal = (student) => {
    setViewModal({ show: true, student });
  };

  // Close view modal
  const closeViewModal = () => {
    setViewModal({ show: false, student: null });
  };

  // Open edit modal
  const openEditModal = (student) => {
    if (!student) {
      showNotification('error', 'ไม่พบข้อมูลนักเรียน');
      return;
    }
    
    setEditForm({
      first_name: student.first_name || '',
      last_name: student.last_name || '',
      gender: student.gender || '',
      grade: student.grade || '',
      classroom: student.classroom || '',
      homeroom_teacher: student.homeroom_teacher || '',
      student_id: student.student_id || '',
      rfid_card_id: student.rfid_card_id || '',
      username: student.user_username || student.username || '',
      password: '',
      face_image: null
    });
    setShowPassword(false);
    setSelectedImage(null);
    setImagePreview(student.face_image || null);
    setEditModal({ show: true, student });
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ show: false, student: null });
    setEditForm({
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
    setShowPassword(false);
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Handle edit form change
  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle image change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showNotification('error', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showNotification('error', 'ขนาดไฟล์ต้องไม่เกิน 5MB');
        return;
      }

      setSelectedImage(file);
      setEditForm(prev => ({
        ...prev,
        face_image: file
      }));

      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setEditForm(prev => ({
      ...prev,
      face_image: null
    }));
    const fileInput = document.getElementById('edit_face_image');
    if (fileInput) fileInput.value = '';
  };

  // Submit edit form
  const handleEditSubmit = async () => {
    // Validation
    if (!editForm.first_name.trim() || !editForm.last_name.trim() || !editForm.student_id.trim()) {
      showNotification('error', 'กรุณากรอกข้อมูลที่จำเป็น');
      return;
    }

    try {
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Prepare form data
      const formData = new FormData();
      
      // Add text fields
      Object.keys(editForm).forEach(key => {
        if (key !== 'face_image' && editForm[key] && editForm[key] !== '') {
          formData.append(key, editForm[key]);
        }
      });

      // Add image file if selected
      if (selectedImage) {
        formData.append('face_image', selectedImage);
      }

      const response = await fetch(`http://127.0.0.1:8000/students/${editModal.student.id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const updatedStudent = await response.json();
        
        setStudents(prevStudents => 
          prevStudents.map(student => 
            student.id === editModal.student.id ? updatedStudent : student
          )
        );
        
        showNotification('success', 'แก้ไขข้อมูลนักเรียนสำเร็จ!');
        closeEditModal();
        await fetchStudents();
        
      } else {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 401) {
          showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        } else if (response.status === 403) {
          showNotification('error', 'คุณไม่มีสิทธิ์ในการแก้ไขนักเรียน');
        } else if (response.status === 400) {
          let errorMessage = 'ข้อมูลที่กรอกไม่ถูกต้อง';
          if (errorData.student_id) {
            errorMessage = 'รหัสนักเรียนนี้มีอยู่แล้ว';
          } else if (errorData.rfid_card_id) {
            errorMessage = 'รหัสบัตร RFID นี้มีอยู่แล้ว';
          } else if (errorData.username) {
            errorMessage = 'Username นี้มีผู้ใช้แล้ว';
          }
          showNotification('error', errorMessage);
        } else {
          showNotification('error', 'ไม่สามารถแก้ไขข้อมูลได้');
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล');
    }
  };

  // Open delete modal
  const openDeleteModal = (student) => {
    setDeleteModal({ show: true, student });
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ show: false, student: null });
  };

  // Handle delete student
  const handleDeleteStudent = async () => {
    try {
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/students/${deleteModal.student.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok || response.status === 204) {
        setStudents(prevStudents => prevStudents.filter(student => student.id !== deleteModal.student.id));
        showNotification('success', 'ลบนักเรียนสำเร็จ!');
        closeDeleteModal();
        await fetchStudents();
        
      } else if (response.status === 401) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
      } else if (response.status === 403) {
        showNotification('error', 'คุณไม่มีสิทธิ์ในการลบนักเรียน');
      } else {
        showNotification('error', 'ไม่สามารถลบนักเรียนได้');
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการลบนักเรียน');
    }
  };

  // Get grade label
  const getGradeLabel = (grade) => {
    const gradeOption = gradeOptions.find(option => option.value === grade);
    return gradeOption ? gradeOption.label : grade;
  };

  // Get gender label
  const getGenderLabel = (gender) => {
    const genderOption = genderOptions.find(option => option.value === gender);
    return genderOption ? genderOption.label : gender;
  };

  // Get teacher name
  const getTeacherName = (teacherId) => {
    const teacher = homeroomTeachers.find(t => t.id == teacherId);
    return teacher ? `${teacher.first_name} ${teacher.last_name}` : 'ไม่ระบุ';
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <GraduationCap size={24} />
                จัดการข้อมูลนักเรียน
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-orange-100">
                  ทั้งหมด {filteredStudents.length} คน
                </span>
                <button
                  onClick={fetchStudents}
                  className="p-2 hover:bg-orange-600 rounded transition-colors"
                  title="รีเฟรช"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Search and Filters Section */}
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาด้วยชื่อ นามสกุล รหัสนักเรียน หรือ username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {/* Grade Filter */}
                <div>
                  <select
                    value={filters.grade}
                    onChange={(e) => handleFilterChange('grade', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ทุกชั้นเรียน</option>
                    {gradeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        ป.{option.value}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Classroom Filter */}
                <div>
                  <select
                    value={filters.classroom}
                    onChange={(e) => handleFilterChange('classroom', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ทุกห้อง</option>
                    {getUniqueClassrooms().map(classroom => (
                      <option key={classroom} value={classroom}>
                        ห้อง {classroom}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Teacher Filter */}
                <div>
                  <select
                    value={filters.homeroom_teacher}
                    onChange={(e) => handleFilterChange('homeroom_teacher', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ครูประจำชั้น (ทั้งหมด)</option>
                    {homeroomTeachers.map(teacher => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.first_name} {teacher.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Clear Filters Button */}
                <div>
                  <button
                    onClick={clearFilters}
                    className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <Filter size={16} />
                    ล้างตัวกรอง
                  </button>
                </div>

                {/* Export CSV Button */}
                <div>
                  <button
                    onClick={handleExportCSV}
                    className="w-full px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center justify-center gap-2"
                  >
                    <Download size={16} />
                    ส่งออก CSV
                  </button>
                </div>
              </div>

              {/* Active Filters Display */}
              {(filters.grade || filters.classroom || filters.homeroom_teacher || searchTerm) && (
                <div className="flex flex-wrap gap-2 p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-blue-700">ตัวกรองที่ใช้:</span>
                  {searchTerm && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ค้นหา: "{searchTerm}"
                    </span>
                  )}
                  {filters.grade && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ชั้น: ป.{filters.grade}
                    </span>
                  )}
                  {filters.classroom && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ห้อง: {filters.classroom}
                    </span>
                  )}
                  {filters.homeroom_teacher && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ครู: {getTeacherName(filters.homeroom_teacher)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Students Table */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                <span className="ml-2">กำลังโหลดข้อมูล...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        นักเรียน
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ชั้นเรียน
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        รหัสนักเรียน
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ครูประจำชั้น
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        การจัดการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                          {searchTerm || Object.values(filters).some(f => f) ? 'ไม่พบนักเรียนที่ตรงกับเงื่อนไข' : 'ไม่มีข้อมูลนักเรียน'}
                        </td>
                      </tr>
                    ) : (
                      currentStudents.map((student) => (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                {student.face_image ? (
                                  <img
                                    src={student.face_image}
                                    alt="รูปนักเรียน"
                                    className="h-10 w-10 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                    <User className="h-5 w-5 text-orange-600" />
                                  </div>
                                )}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {student.first_name} {student.last_name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {getGenderLabel(student.gender)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ป.{student.grade}/{student.classroom}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                            {student.student_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                            {student.user_username || student.username}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {getTeacherName(student.homeroom_teacher)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => openViewModal(student)}
                                className="text-green-600 hover:text-green-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-green-50"
                              >
                                <Eye size={14} />
                                ดู
                              </button>
                              <button
                                onClick={() => openEditModal(student)}
                                className="text-blue-600 hover:text-blue-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
                              >
                                <Edit size={14} />
                                แก้ไข
                              </button>
                              <button
                                onClick={() => openDeleteModal(student)}
                                className="text-red-600 hover:text-red-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                ลบ
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {filteredStudents.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-700">
                  แสดง {startIndex + 1} ถึง {Math.min(endIndex, filteredStudents.length)} จาก {filteredStudents.length} รายการ
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded flex items-center gap-1 ${
                      currentPage === 1 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <ChevronLeft size={16} />
                    ก่อนหน้า
                  </button>
                  
                  <div className="flex space-x-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 rounded ${
                          currentPage === page
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded flex items-center gap-1 ${
                      currentPage === totalPages 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    ถัดไป
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Modal */}
      {viewModal.show && viewModal.student && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">ข้อมูลนักเรียน</h3>
              <button
                onClick={closeViewModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-center mb-4">
                {viewModal.student.face_image ? (
                  <img
                    src={viewModal.student.face_image}
                    alt="รูปนักเรียน"
                    className="h-20 w-20 rounded-full object-cover border-2 border-gray-300"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-orange-100 flex items-center justify-center">
                    <User className="h-10 w-10 text-orange-600" />
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ชื่อ-นามสกุล:</span>
                  <span className="text-gray-900">{viewModal.student.first_name} {viewModal.student.last_name}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">เพศ:</span>
                  <span className="text-gray-900">{getGenderLabel(viewModal.student.gender)}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ชั้นเรียน:</span>
                  <span className="text-gray-900">ป.{viewModal.student.grade}/{viewModal.student.classroom}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ครูประจำชั้น:</span>
                  <span className="text-gray-900">{getTeacherName(viewModal.student.homeroom_teacher)}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">รหัสนักเรียน:</span>
                  <span className="text-gray-900 font-mono">{viewModal.student.student_id}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">รหัสบัตร RFID:</span>
                  <span className="text-gray-900 font-mono">{viewModal.student.rfid_card_id}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">Username:</span>
                  <span className="text-gray-900 font-mono">{viewModal.student.user_username || viewModal.student.username}</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end mt-6">
              <button
                onClick={closeViewModal}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.show && editModal.student && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">แก้ไขข้อมูลนักเรียน</h3>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {/* รูปภาพ */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">รูปภาพใบหน้า</label>
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Camera className="mx-auto text-gray-400 mb-2" size={24} />
                    <p className="text-gray-600 mb-2 text-sm">เลือกรูปภาพใบหน้า</p>
                    <input
                      type="file"
                      id="edit_face_image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="block w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-orange-50 file:text-orange-700"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-16 h-16 object-cover rounded border-2 border-gray-300"
                      />
                      <button
                        onClick={removeImage}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={10} />
                      </button>
                    </div>
                    <div>
                      <button
                        onClick={() => document.getElementById('edit_face_image').click()}
                        className="px-3 py-1 text-sm text-orange-600 border border-orange-600 rounded hover:bg-orange-50"
                      >
                        เปลี่ยนรูปภาพ
                      </button>
                      <input
                        type="file"
                        id="edit_face_image"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* ชื่อ */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อ *</label>
                  <input
                    type="text"
                    name="first_name"
                    value={editForm.first_name}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    required
                  />
                </div>
                
                {/* นามสกุล */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">นามสกุล *</label>
                  <input
                    type="text"
                    name="last_name"
                    value={editForm.last_name}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    required
                  />
                </div>

                {/* เพศ */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">เพศ</label>
                  <select
                    name="gender"
                    value={editForm.gender}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">เลือกเพศ</option>
                    {genderOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ชั้นเรียน */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">ชั้นเรียน</label>
                  <select
                    name="grade"
                    value={editForm.grade}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">เลือกชั้นเรียน</option>
                    {gradeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ห้อง */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">ห้อง</label>
                  <input
                    type="text"
                    name="classroom"
                    value={editForm.classroom}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  />
                </div>

                {/* ครูประจำชั้น */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">ครูประจำชั้น</label>
                  <select
                    name="homeroom_teacher"
                    value={editForm.homeroom_teacher}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">เลือกครูประจำชั้น</option>
                    {homeroomTeachers.map(teacher => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.first_name} {teacher.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* รหัสนักเรียน */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">รหัสนักเรียน *</label>
                  <input
                    type="text"
                    name="student_id"
                    value={editForm.student_id}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    required
                  />
                </div>

                {/* รหัสบัตร RFID */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">รหัสบัตร RFID</label>
                  <input
                    type="text"
                    name="rfid_card_id"
                    value={editForm.rfid_card_id}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={editForm.username}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  />
                </div>

                {/* รหัสผ่านใหม่ */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    รหัสผ่านใหม่ <span className="text-gray-400 font-normal">(เว้นว่างหากไม่เปลี่ยน)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={editForm.password}
                      onChange={handleEditFormChange}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                      placeholder="กรอกรหัสผ่านใหม่"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleEditSubmit}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-2"
              >
                <Save size={16} />
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && deleteModal.student && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">ยืนยันการลบ</h3>
              <button
                onClick={closeDeleteModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="text-red-500" size={24} />
                <p className="text-gray-700">
                  คุณต้องการลบนักเรียนคนนี้หรือไม่?
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="font-medium">
                  {deleteModal.student.first_name} {deleteModal.student.last_name}
                </p>
                <p className="text-sm text-gray-600">
                  รหัสนักเรียน: {deleteModal.student.student_id}
                </p>
                <p className="text-sm text-gray-600">
                  ชั้นเรียน: ป.{deleteModal.student.grade}/{deleteModal.student.classroom}
                </p>
              </div>
              <p className="text-red-600 text-sm mt-2">
                การกระทำนี้ไม่สามารถยกเลิกได้
              </p>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDeleteStudent}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 flex items-center gap-2"
              >
                <Trash2 size={16} />
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}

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

export default ManageStudents;