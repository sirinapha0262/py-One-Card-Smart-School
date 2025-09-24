// FixAttendance.jsx
import React, { useState, useEffect } from 'react';
import {
  Search, Eye, User, Filter, Download, RefreshCw,
  ChevronLeft, ChevronRight, X, Users, Clock,
  CheckCircle, AlertTriangle, Calendar, Edit,
  LogIn, LogOut, Save, RotateCcw, Plus
} from 'lucide-react';
import './../App.css';

const FixAttendance = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Filter states
  const [filters, setFilters] = useState({
    date: '',
    status: '',
    grade: '',
    classroom: ''
  });

  // View type states (รายวัน/รายเดือน/รายปี)
  const [viewType, setViewType] = useState('daily'); // daily, monthly, yearly
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());

  // Modal states
  const [editModal, setEditModal] = useState({ show: false, record: null, isManual: false });
  const [viewModal, setViewModal] = useState({ show: false, record: null });
  const [addManualModal, setAddManualModal] = useState({ show: false });

  // Form states for editing
  const [editForm, setEditForm] = useState({
    check_in_time: '',
    check_out_time: '',
    status: '',
    notes: ''
  });

  // Form states for manual entry
  const [manualForm, setManualForm] = useState({
    student: '',
    date: new Date().toISOString().split('T')[0],
    check_in_time: '',
    check_out_time: '',
    status: 'present',
    notes: ''
  });

  // New state for manual record type (check-in or check-out)
  const [manualRecordType, setManualRecordType] = useState('check_in');

  const statusOptions = [
    { value: 'present', label: 'มา', color: 'green' },
    { value: 'late', label: 'มาสาย', color: 'orange' },
    { value: 'absent', label: 'ขาด', color: 'red' },
    { value: 'early_leave', label: 'ออกก่อนเวลา', color: 'yellow' }
  ];

  const gradeOptions = [
    { value: '1', label: 'ประถมศึกษาปีที่ 1' },
    { value: '2', label: 'ประถมศึกษาปีที่ 2' },
    { value: '3', label: 'ประถมศึกษาปีที่ 3' },
    { value: '4', label: 'ประถมศึกษาปีที่ 4' },
    { value: '5', label: 'ประถมศึกษาปีที่ 5' },
    { value: '6', label: 'ประถมศึกษาปีที่ 6' }
  ];

  // Month options for Thai language
  const monthOptions = [
    { value: '01', label: 'มกราคม' },
    { value: '02', label: 'กุมภาพันธ์' },
    { value: '03', label: 'มีนาคม' },
    { value: '04', label: 'เมษายน' },
    { value: '05', label: 'พฤษภาคม' },
    { value: '06', label: 'มิถุนายน' },
    { value: '07', label: 'กรกฎาคม' },
    { value: '08', label: 'สิงหาคม' },
    { value: '09', label: 'กันยายน' },
    { value: '10', label: 'ตุลาคม' },
    { value: '11', label: 'พฤศจิกายน' },
    { value: '12', label: 'ธันวาคม' }
  ];

  // Year options (5 years back and 1 year forward)
  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 5; i <= currentYear + 1; i++) {
      years.push(i.toString());
    }
    return years;
  };

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

  // Fetch students for manual entry
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) return;

      const response = await fetch('http://127.0.0.1:8000/students/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  // Fetch attendance records from API
  const fetchAttendanceRecords = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');

      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Build query parameters based on view type
      const queryParams = new URLSearchParams();
      
      if (viewType === 'daily') {
        if (filters.date) queryParams.append('date', filters.date);
      } else if (viewType === 'monthly') {
        if (monthFilter && yearFilter) {
          queryParams.append('month', `${yearFilter}-${monthFilter}`);
        }
      } else if (viewType === 'yearly') {
        if (yearFilter) {
          queryParams.append('year', yearFilter);
        }
      }
      
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.grade) queryParams.append('grade', filters.grade);
      if (filters.classroom) queryParams.append('classroom', filters.classroom);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/attendance/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAttendanceRecords(Array.isArray(data) ? data : []);
      } else if (response.status === 401) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
      } else {
        showNotification('error', 'ไม่สามารถดึงข้อมูลการเข้าเรียนได้');
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceRecords();
    fetchStudents();
  }, [filters, searchTerm, viewType, monthFilter, yearFilter]);

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
  };

  // Handle view type change
  const handleViewTypeChange = (type) => {
    setViewType(type);
    setCurrentPage(1);
    
    // Reset date filter when changing view type
    if (type !== 'daily') {
      setFilters(prev => ({ ...prev, date: '' }));
    }
    
    // Set default month and year if not set
    if (type === 'monthly' && !monthFilter) {
      const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
      setMonthFilter(currentMonth);
    }
    
    if ((type === 'monthly' || type === 'yearly') && !yearFilter) {
      setYearFilter(new Date().getFullYear().toString());
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      date: '',
      status: '',
      grade: '',
      classroom: ''
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Open edit modal
  const openEditModal = (record, isManual = false) => {
    setEditModal({ show: true, record, isManual });

    // Pre-fill form with current data
    setEditForm({
      check_in_time: record.check_in_time || '',
      check_out_time: record.check_out_time || '',
      status: record.status || 'present',
      notes: record.notes || ''
    });
  };

  // Open view modal
  const openViewModal = (record) => {
    setViewModal({ show: true, record });
  };

  // Open add manual modal
  const openAddManualModal = () => {
    setAddManualModal({ show: true });
    setManualForm({
      student: '',
      date: new Date().toISOString().split('T')[0],
      check_in_time: '',
      check_out_time: '',
      status: 'present',
      notes: ''
    });
    setManualRecordType('check_in'); // Reset to check-in by default
  };

  // Close modals
  const closeModals = () => {
    setEditModal({ show: false, record: null, isManual: false });
    setViewModal({ show: false, record: null });
    setAddManualModal({ show: false });
    setEditForm({
      check_in_time: '',
      check_out_time: '',
      status: '',
      notes: ''
    });
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle manual form input changes
  const handleManualInputChange = (e) => {
    const { name, value } = e.target;
    setManualForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Set current time for edit form
  const setCurrentTimeForEdit = (field) => {
    const now = new Date();
    const timeString = now.toTimeString().substring(0, 5); // HH:MM format
    
    setEditForm(prev => ({
      ...prev,
      [field]: timeString
    }));
  };

  // Set current time for manual entry
  const setCurrentTime = () => {
    const now = new Date();
    const timeString = now.toTimeString().substring(0, 5); // HH:MM format

    if (manualRecordType === 'check_in') {
      setManualForm(prev => ({ ...prev, check_in_time: timeString, check_out_time: '' }));
    } else { // 'check_out'
      setManualForm(prev => ({ ...prev, check_out_time: timeString, check_in_time: '' }));
    }
  };

  // Submit edited attendance record
  const submitEdit = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      const url = `http://127.0.0.1:8000/attendance/${editModal.record.id}/`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...editForm,
          is_manual_entry: editModal.isManual
        })
      });

      if (response.ok) {
        showNotification('success', 'แก้ไขข้อมูลการเข้าเรียนเรียบร้อย');
        fetchAttendanceRecords();
        closeModals();
      } else {
        const errorData = await response.json();
        showNotification('error', errorData.message || 'เกิดข้อผิดพลาดในการแก้ไข');
      }
    } catch (error) {
      console.error('Error updating attendance:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
  };

  // Create new manual attendance record
  const createManualRecord = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      if (!manualForm.student) {
        showNotification('error', 'กรุณาเลือกนักเรียน');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/attendance/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          student: parseInt(manualForm.student),
          date: manualForm.date,
          check_in_time: manualForm.check_in_time || null,
          check_out_time: manualForm.check_out_time || null,
          status: manualForm.status,
          notes: manualForm.notes,
          is_manual_entry: true
        })
      });

      if (response.ok) {
        showNotification('success', 'สร้างบันทึกการเข้าเรียนเรียบร้อย');
        fetchAttendanceRecords();
        closeModals();
      } else {
        const errorData = await response.json();
        showNotification('error', errorData.message || 'เกิดข้อผิดพลาดในการสร้างบันทึก');
      }
    } catch (error) {
      console.error('Error creating attendance:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
  };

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
      
      if (viewType === 'daily') {
        if (filters.date) queryParams.append('date', filters.date);
      } else if (viewType === 'monthly') {
        if (monthFilter && yearFilter) {
          queryParams.append('month', `${yearFilter}-${monthFilter}`);
        }
      } else if (viewType === 'yearly') {
        if (yearFilter) {
          queryParams.append('year', yearFilter);
        }
      }
      
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.grade) queryParams.append('grade', filters.grade);
      if (filters.classroom) queryParams.append('classroom', filters.classroom);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/attendance/export/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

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
        a.download = `attendance_records_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
      } else {
        // Fallback: สร้าง CSV จากข้อมูลที่มี
        exportToCSV(filteredRecords);
      }
    } catch (error) {
      console.error('Export error:', error);
      // Fallback: สร้าง CSV จากข้อมูลที่มี
      exportToCSV(filteredRecords);
    }
  };

  // Fallback CSV export function
  const exportToCSV = (data) => {
    const headers = [
      'วันที่',
      'รหัสนักเรียน',
      'ชื่อ-นามสกุล',
      'ชั้นเรียน',
      'เวลาเข้า',
      'เวลาออก',
      'สถานะ',
      'บันทึกโดย',
      'หมายเหตุ'
    ];

    const csvContent = [
      '\ufeff' + headers.join(','), // BOM for UTF-8
      ...data.map(record => [
        formatDate(record.date) || '',
        record.student_id || '',
        record.student_name || '',
        record.grade && record.classroom ? `ป.${record.grade}/${record.classroom}` : '',
        formatTime(record.check_in_time) || '',
        formatTime(record.check_out_time) || '',
        getStatusInfo(record.status).label || '',
        record.recorded_by || 'ระบบ',
        record.notes || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_records_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
  };

  // Filter records based on search term and filters
  const filteredRecords = attendanceRecords.filter(record => {
    const matchesSearch = !searchTerm || (
      record.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.grade?.includes(searchTerm) ||
      record.classroom?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const matchesDate = !filters.date || record.date === filters.date;
    const matchesStatus = !filters.status || record.status === filters.status;
    const matchesGrade = !filters.grade || record.grade === filters.grade;
    const matchesClassroom = !filters.classroom || record.classroom?.toLowerCase().includes(filters.classroom.toLowerCase());

    return matchesSearch && matchesDate && matchesStatus && matchesGrade && matchesClassroom;
  });

  // Get unique classrooms for filter
  const getUniqueClassrooms = () => {
    const classrooms = [...new Set(attendanceRecords.map(record => record.classroom).filter(Boolean))];
    return classrooms.sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = filteredRecords.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, viewType, monthFilter, yearFilter]);

  // Get status label and color
  const getStatusInfo = (status) => {
    const statusOption = statusOptions.find(option => option.value === status);
    return statusOption || { label: status, color: 'gray' };
  };

  // Format time for display
  const formatTime = (time) => {
    if (!time) return '-';
    return time.substring(0, 5); // HH:MM format
  };

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // Get current view title
  const getViewTitle = () => {
    if (viewType === 'daily') {
      return filters.date ? `รายวัน - ${formatDate(filters.date)}` : 'รายวัน - วันที่ทั้งหมด';
    } else if (viewType === 'monthly') {
      const month = monthOptions.find(m => m.value === monthFilter);
      return `รายเดือน - ${month ? month.label : ''} ${yearFilter}`;
    } else if (viewType === 'yearly') {
      return `รายปี - พ.ศ. ${parseInt(yearFilter) + 543}`;
    }
    return 'ข้อมูลการเข้าเรียน';
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Clock size={24} />
                แก้ไขข้อมูลการเข้า-ออกโรงเรียน
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-orange-100">
                  {getViewTitle()} - ทั้งหมด {filteredRecords.length} รายการ
                </span>
                <button
                  onClick={fetchAttendanceRecords}
                  className="p-2 hover:bg-orange-600 rounded transition-colors"
                  title="รีเฟรช"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* View Type Selector */}
            <div className="mb-4">
              <div className="flex space-x-2">
                <button
                  onClick={() => handleViewTypeChange('daily')}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                    viewType === 'daily' 
                      ? 'bg-orange-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <Calendar size={16} />
                  รายวัน
                </button>
                <button
                  onClick={() => handleViewTypeChange('monthly')}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                    viewType === 'monthly' 
                      ? 'bg-orange-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <Calendar size={16} />
                  รายเดือน
                </button>
                <button
                  onClick={() => handleViewTypeChange('yearly')}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                    viewType === 'yearly' 
                      ? 'bg-orange-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <Calendar size={16} />
                  รายปี
                </button>
              </div>
            </div>

            {/* Search and Filters Section */}
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาด้วยชื่อนักเรียน รหัสนักเรียน ชั้นเรียน หรือห้อง..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                {/* Date/Month/Year Filter based on view type */}
                {viewType === 'daily' && (
                  <div>
                    <input
                      type="date"
                      value={filters.date}
                      onChange={(e) => handleFilterChange('date', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    />
                  </div>
                )}
                
                {viewType === 'monthly' && (
                  <>
                    <div>
                      <select
                        value={monthFilter}
                        onChange={(e) => setMonthFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                      >
                        <option value="">เลือกเดือน</option>
                        {monthOptions.map(month => (
                          <option key={month.value} value={month.value}>
                            {month.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <select
                        value={yearFilter}
                        onChange={(e) => setYearFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                      >
                        <option value="">เลือกปี</option>
                        {getYearOptions().map(year => (
                          <option key={year} value={year}>
                            พ.ศ. {parseInt(year) + 543}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
                
                {viewType === 'yearly' && (
                  <div>
                    <select
                      value={yearFilter}
                      onChange={(e) => setYearFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    >
                      <option value="">เลือกปี</option>
                      {getYearOptions().map(year => (
                        <option key={year} value={year}>
                          พ.ศ. {parseInt(year) + 543}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Status Filter */}
                <div>
                  <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ทุกสถานะ</option>
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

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

              {/* Action Buttons Row */}
              <div className="flex justify-end">
                <button
                  onClick={openAddManualModal}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-2"
                >
                  <Plus size={16} />
                  บันทึกเข้า-ออกด้วยตนเอง
                </button>
              </div>

              {/* Active Filters Display */}
              {(filters.date || filters.status || filters.grade || filters.classroom || searchTerm || monthFilter || yearFilter) && (
                <div className="flex flex-wrap gap-2 p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm font-medium text-orange-700">ตัวกรองที่ใช้:</span>
                  {searchTerm && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      ค้นหา: "{searchTerm}"
                    </span>
                  )}
                  {viewType === 'daily' && filters.date && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      วันที่: {formatDate(filters.date)}
                    </span>
                  )}
                  {viewType === 'monthly' && monthFilter && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      เดือน: {monthOptions.find(m => m.value === monthFilter)?.label} {yearFilter}
                    </span>
                  )}
                  {viewType === 'yearly' && yearFilter && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      ปี: พ.ศ. {parseInt(yearFilter) + 543}
                    </span>
                  )}
                  {filters.status && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      สถานะ: {getStatusInfo(filters.status).label}
                    </span>
                  )}
                  {filters.grade && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      ชั้น: ป.{filters.grade}
                    </span>
                  )}
                  {filters.classroom && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                      ห้อง: {filters.classroom}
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
                          วันที่
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          เวลาเข้า
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          เวลาออก
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          สถานะ
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          การจัดการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentRecords.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                            {searchTerm || Object.values(filters).some(f => f) || monthFilter || yearFilter ? 'ไม่พบข้อมูลการเข้าเรียนที่ตรงกับเงื่อนไข' : 'ไม่มีข้อมูลการเข้าเรียน'}
                          </td>
                        </tr>
                      ) : (
                        currentRecords.map((record) => {
                          const statusInfo = getStatusInfo(record.status);
                          return (
                            <tr key={record.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10">
                                    <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                      <User className="h-5 w-5 text-orange-600" />
                                    </div>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {record.student_name}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {record.grade && record.classroom ? `ป.${record.grade}/${record.classroom}` : ''}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatDate(record.date)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatTime(record.check_in_time)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatTime(record.check_out_time)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full bg-${statusInfo.color}-100 text-${statusInfo.color}-800`}>
                                  {statusInfo.label}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                <button
                                  onClick={() => openViewModal(record)}
                                  className="text-blue-600 hover:text-blue-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
                                >
                                  <Eye size={14} />
                                  ดู
                                </button>
                                <button
                                  onClick={() => openEditModal(record, false)}
                                  className="text-green-600 hover:text-green-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-green-50"
                                >
                                  <Edit size={14} />
                                  แก้ไข
                                </button>
                                {!record.check_in_time && !record.check_out_time && (
                                  <button
                                    onClick={() => openEditModal(record, true)}
                                    className="text-orange-600 hover:text-orange-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-orange-50"
                                  >
                                    <LogIn size={14} />
                                    บันทึกเอง
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {filteredRecords.length > 0 && totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6">
                    <div className="text-sm text-gray-700">
                      แสดง {startIndex + 1} ถึง {Math.min(endIndex, filteredRecords.length)} จาก {filteredRecords.length} รายการ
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
      {viewModal.show && viewModal.record && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">รายละเอียดการเข้าเรียน</h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">นักเรียน:</span>
                  <span className="text-gray-900">{viewModal.record.student_name}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ชั้นเรียน:</span>
                  <span className="text-gray-900">ป.{viewModal.record.grade}/{viewModal.record.classroom}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">วันที่:</span>
                  <span className="text-gray-900">{formatDate(viewModal.record.date)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">เวลาเข้า:</span>
                  <span className="text-gray-900">{formatTime(viewModal.record.check_in_time)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">เวลาออก:</span>
                  <span className="text-gray-900">{formatTime(viewModal.record.check_out_time)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">สถานะ:</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    getStatusInfo(viewModal.record.status).color === 'green' ? 'bg-green-100 text-green-800' :
                    getStatusInfo(viewModal.record.status).color === 'orange' ? 'bg-orange-100 text-orange-800' :
                    getStatusInfo(viewModal.record.status).color === 'red' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {getStatusInfo(viewModal.record.status).label}
                  </span>
                </div>

                {viewModal.record.notes && (
                  <div className="flex justify-between items-start py-2 border-b">
                    <span className="font-medium text-gray-600">หมายเหตุ:</span>
                    <span className="text-gray-900 text-sm text-right max-w-xs">{viewModal.record.notes}</span>
                  </div>
                )}

                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">บันทึกโดย:</span>
                  <span className="text-gray-900 text-sm">
                    {viewModal.record.recorded_by ? 'ครู' : 'ระบบ'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6 space-x-2">
              <button
                onClick={() => {
                  closeModals();
                  openEditModal(viewModal.record, false);
                }}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 flex items-center gap-2"
              >
                <Edit size={16} />
                แก้ไข
              </button>
              <button
                onClick={closeModals}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.show && editModal.record && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editModal.isManual ? 'บันทึกการเข้าเรียนด้วยตนเอง' : 'แก้ไขข้อมูลการเข้าเรียน'}
              </h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="text-sm text-orange-700">
                  <strong>นักเรียน:</strong> {editModal.record.student_name} (ป.{editModal.record.grade}/{editModal.record.classroom})
                </p>
                <p className="text-sm text-orange-700">
                  <strong>วันที่:</strong> {formatDate(editModal.record.date)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">เวลาเข้า</label>
                  <div className="flex gap-2">
                    <input
                      type="time"
                      name="check_in_time"
                      value={editForm.check_in_time}
                      onChange={handleInputChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    />
                    <button
                      onClick={() => setCurrentTimeForEdit('check_in_time')}
                      className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1 text-sm"
                    >
                      <Clock size={14} />
                      เวลานี้
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">เวลาออก</label>
                  <div className="flex gap-2">
                    <input
                      type="time"
                      name="check_out_time"
                      value={editForm.check_out_time}
                      onChange={handleInputChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    />
                    <button
                      onClick={() => setCurrentTimeForEdit('check_out_time')}
                      className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1 text-sm"
                    >
                      <Clock size={14} />
                      เวลานี้
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ</label>
                <textarea
                  name="notes"
                  value={editForm.notes}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  placeholder="บันทึกหมายเหตุเพิ่มเติม (ถ้ามี)"
                />
              </div>
            </div>

            <div className="flex justify-end mt-6 space-x-2">
              <button
                onClick={closeModals}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ยกเลิก
              </button>
              <button
                onClick={submitEdit}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-2"
              >
                <Save size={16} />
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Manual Record Modal */}
      {addManualModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">บันทึกการเข้าเรียนด้วยตนเอง</h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">นักเรียน</label>
                <select
                  name="student"
                  value={manualForm.student}
                  onChange={handleManualInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                >
                  <option value="">เลือกนักเรียน</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.first_name} {student.last_name} (ป.{student.grade}/{student.classroom})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">วันที่</label>
                <input
                  type="date"
                  name="date"
                  value={manualForm.date}
                  onChange={handleManualInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ประเภทการบันทึก</label>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="recordType"
                      value="check_in"
                      checked={manualRecordType === 'check_in'}
                      onChange={(e) => setManualRecordType(e.target.value)}
                      className="form-radio h-4 w-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                    />
                    <span className="ml-2 text-gray-700">บันทึกเข้า</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="recordType"
                      value="check_out"
                      checked={manualRecordType === 'check_out'}
                      onChange={(e) => setManualRecordType(e.target.value)}
                      className="form-radio h-4 w-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                    />
                    <span className="ml-2 text-gray-700">บันทึกออก</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {manualRecordType === 'check_in' ? 'เวลาเข้า' : 'เวลาออก'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="time"
                    name={manualRecordType === 'check_in' ? 'check_in_time' : 'check_out_time'}
                    value={manualRecordType === 'check_in' ? manualForm.check_in_time : manualForm.check_out_time}
                    onChange={handleManualInputChange}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  />
                  <button
                    onClick={setCurrentTime}
                    className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1 text-sm"
                  >
                    <Clock size={14} />
                    เวลานี้
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                <select
                  name="status"
                  value={manualForm.status}
                  onChange={handleManualInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ</label>
                <textarea
                  name="notes"
                  value={manualForm.notes}
                  onChange={handleManualInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  placeholder="บันทึกหมายเหตุเพิ่มเติม (ถ้ามี)"
                />
              </div>
            </div>

            <div className="flex justify-end mt-6 space-x-2">
              <button
                onClick={closeModals}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ยกเลิก
              </button>
              <button
                onClick={createManualRecord}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-2"
              >
                <Save size={16} />
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
          notification.type === 'success' ? 'bg-green-500' : 
          notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
        } text-white`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle size={20} />
            ) : notification.type === 'error' ? (
              <AlertTriangle size={20} />
            ) : (
              <Clock size={20} />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FixAttendance;