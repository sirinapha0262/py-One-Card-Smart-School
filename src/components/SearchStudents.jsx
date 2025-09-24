//SearchStudents.jsx
import React, { useState, useEffect } from 'react';
import { 
  Search, Eye, User, Filter, Download, RefreshCw, 
  ChevronLeft, ChevronRight, X, Users, GraduationCap,
  CheckCircle, AlertTriangle
} from 'lucide-react';
import './../App.css';


const SearchStudents = () => {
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
  const [viewModal, setViewModal] = useState({ show: false, student: null });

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
        a.download = `students_search_${new Date().toISOString().split('T')[0]}.csv`;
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
    a.download = `students_search_${new Date().toISOString().split('T')[0]}.csv`;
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
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Search size={24} />
                ค้นหารายชื่อนักเรียน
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

            {/* Table */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                <span className="ml-2">กำลังโหลดข้อมูล...</span>
              </div>
            ) : (
              <>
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
                              <button
                                onClick={() => openViewModal(student)}
                                className="text-orange-600 hover:text-orange-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-orange-50"
                              >
                                <Eye size={14} />
                                ดูรายละเอียด
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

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
              </>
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

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">คะแนนพฤติกรรม:</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    viewModal.student.behavior_score >= 80 
                      ? 'bg-green-100 text-green-800' 
                      : viewModal.student.behavior_score >= 60 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-red-100 text-red-800'
                  }`}>
                    {viewModal.student.behavior_score || 100} คะแนน
                  </span>
                </div>

                {viewModal.student.created_at && (
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="font-medium text-gray-600">วันที่เข้าระบบ:</span>
                    <span className="text-gray-900">
                      {new Date(viewModal.student.created_at).toLocaleDateString('th-TH')}
                    </span>
                  </div>
                )}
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

export default SearchStudents;