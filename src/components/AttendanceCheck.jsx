// src/components/AttendanceCheck.jsx
import React, { useState, useEffect } from 'react';
import { 
  Clock, Users, UserCheck, UserX, Timer, RefreshCw, 
  Search, Filter, ChevronDown, AlertCircle, CheckCircle, 
  X, Plus, Edit, Camera, Calendar, AlertTriangle, Download, User,
  ChevronLeft, ChevronRight, CalendarDays, TrendingUp
} from 'lucide-react';

const AttendanceCheck = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // State for data
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [students, setStudents] = useState([]);
  
  // CORRECTED: State for filters and view management to use current date
  const [filters, setFilters] = useState({
    view: 'daily', // 'daily', 'monthly', 'yearly'
    date: new Date().toISOString().split('T')[0], // Set to today's date in YYYY-MM-DD format
    month: String(new Date().getMonth() + 1).padStart(2, '0'), // Set to the current month
    year: new Date().getFullYear(), // Set to the current year
    grade: '',
    classroom: '',
    status: '',
    search: ''
  });

  // State for debounced search
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  // State for classrooms
  const [classrooms, setClassrooms] = useState([]);
  const [gradeClassrooms, setGradeClassrooms] = useState([]);

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

  // Debounced search handler
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    setSearchTimeout(
      setTimeout(() => {
        setFilters(prev => ({ ...prev, search: value }));
      }, 500)
    );
  };
  
  // Function to calculate attendance summary for monthly/yearly views
  const calculateSummary = (records) => {
    if (!records || records.length === 0) return [];

    const summary = records.reduce((acc, record) => {
        const studentId = record.student_id;
        if (!acc[studentId]) {
            acc[studentId] = {
                student_id: studentId,
                student_name: record.student_name,
                grade: record.grade,
                classroom: record.classroom,
                present: 0,
                late: 0,
                absent: 0,
                early_leave: 0,
                total: 0
            };
        }
        
        if (acc[studentId][record.status] !== undefined) {
          acc[studentId][record.status]++;
        }
        acc[studentId].total++;
        
        return acc;
    }, {});

    return Object.values(summary).sort((a, b) => a.student_id.localeCompare(b.student_id));
  };

  // Fetch data when component mounts or filters change
  useEffect(() => {
    fetchData();
  }, [filters.view, filters.date, filters.month, filters.year, filters.grade, filters.classroom, filters.status, filters.search]);

  // Update classroom list when students or grade filter change
  useEffect(() => {
    if (students.length > 0) {
      const allClassrooms = [...new Set(students.map(s => s.classroom))].sort();
      setClassrooms(allClassrooms);

      if (filters.grade) {
        const filteredClassrooms = [...new Set(students.filter(s => String(s.grade) === String(filters.grade)).map(s => s.classroom))].sort();
        setGradeClassrooms(filteredClassrooms);
      } else {
        setGradeClassrooms(allClassrooms);
      }
    }
  }, [students, filters.grade]);
  
  // Reset classroom filter when grade is cleared
  useEffect(() => {
    if (!filters.grade) {
      setFilters(prevFilters => ({...prevFilters, classroom: ''}));
    }
  }, [filters.grade]);
  
  // Reset status filter for summary views
  useEffect(() => {
    if (filters.view === 'monthly' || filters.view === 'yearly') {
        setFilters(prev => ({...prev, status: ''}));
    }
  }, [filters.view]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access');
      if (!token) {
        throw new Error('401');
      }

      const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
      const fetchWithAuth = async (url) => {
        const response = await fetch(url, { headers });
        if (response.status === 401) throw new Error('401');
        if (!response.ok) throw new Error(`Failed to fetch from ${url}: Status ${response.status}`);
        return response.json();
      };

      const queryParams = new URLSearchParams();
      // Add view-specific time parameters
      if (filters.view === 'daily' && filters.date) {
        queryParams.append('date', filters.date);
      } else if (filters.view === 'monthly' && filters.month && filters.year) {
        queryParams.append('month', filters.month);
        queryParams.append('year', filters.year);
      } else if (filters.view === 'yearly' && filters.year) {
        queryParams.append('year', filters.year);
      }
      
      // Add other filters
      if (filters.grade) queryParams.append('grade', filters.grade);
      if (filters.classroom) queryParams.append('classroom', filters.classroom);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.search) queryParams.append('search', filters.search);

      // Fetch attendance data
      const attendanceData = await fetchWithAuth(`http://127.0.0.1:8000/attendance/?${queryParams}`);
      const records = Array.isArray(attendanceData) ? attendanceData : (attendanceData.results || []);
      const transformedRecords = records.map(record => ({
        id: record.id,
        date: record.date || record.attendance_date,
        student_id: record.student?.student_id || record.student_id || '',
        student_name: record.student?.name || record.student_name ||
                      `${record.student?.first_name || ''} ${record.student?.last_name || ''}`.trim(),
        grade: record.student?.grade || record.grade || '',
        classroom: record.student?.classroom || record.classroom || '',
        check_in_time: record.check_in_time || record.check_in || null,
        check_out_time: record.check_out_time || record.check_out || null,
        status: record.status || 'present'
      }));
      
      // *** START OF FIX ***
      // Handle data based on view with added client-side filtering for robustness
      if (filters.view === 'daily') {
        // First, strictly filter records to match the selected date
        const dailyRecords = transformedRecords.filter(record => record.date === filters.date);

        // Then, ensure unique students from that day's records
        const uniqueStudentRecords = Object.values(dailyRecords.reduce((acc, record) => {
            // Keep the last record found for a given student_id for that specific day
            acc[record.student_id] = record;
            return acc;
        }, {}));
        setAttendanceRecords(uniqueStudentRecords);

      } else if (filters.view === 'monthly') {
          const monthlyRecords = transformedRecords.filter(record => {
              if (!record.date) return false;
              // Slicing YYYY-MM-DD to get YYYY and MM parts for comparison
              const recordYear = record.date.substring(0, 4);
              const recordMonth = record.date.substring(5, 7);
              return recordYear === String(filters.year) && recordMonth === String(filters.month);
          });
          setAttendanceRecords(monthlyRecords);
          setSummaryData(calculateSummary(monthlyRecords));

      } else if (filters.view === 'yearly') {
          const yearlyRecords = transformedRecords.filter(record => {
              if (!record.date) return false;
              // Slicing YYYY-MM-DD to get YYYY part for comparison
              const recordYear = record.date.substring(0, 4);
              return recordYear === String(filters.year);
          });
          setAttendanceRecords(yearlyRecords);
          setSummaryData(calculateSummary(yearlyRecords));
      }
      // *** END OF FIX ***


      // Fetch student list (only if needed, maybe once)
      if (students.length === 0) {
        const studentsData = await fetchWithAuth('http://127.0.0.1:8000/students/');
        const studentsList = Array.isArray(studentsData) ? studentsData : (studentsData.results || []);
        setStudents(studentsList);
      }

    } catch (err) {
      if (err.message === '401') {
        setError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        showNotification('error', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
      } else {
        console.error('Error fetching data:', err);
        setError('ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อ');
        showNotification('error', 'ไม่สามารถโหลดข้อมูลได้');
      }
    } finally {
      setLoading(false);
    }
  };

  // Get current period display text
  const getCurrentPeriodText = () => {
    try {
      if (filters.view === 'daily' && filters.date) {
        const [year, month, day] = filters.date.split('-');
        const date = new Date(year, month - 1, day);
        const thaiMonths = [
          'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
          'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
        ];
        return `${date.getDate()} ${thaiMonths[date.getMonth()]} ${date.getFullYear() + 543}`;
      } else if (filters.view === 'monthly' && filters.month && filters.year) {
        const thaiMonths = [
          'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
          'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
        ];
        return `${thaiMonths[parseInt(filters.month) - 1]} ${parseInt(filters.year) + 543}`;
      } else if (filters.view === 'yearly' && filters.year) {
        return `ปี ${parseInt(filters.year) + 543}`;
      }
      return 'ไม่ระบุช่วงเวลา';
    } catch (error) {
      console.error("Error formatting date:", error);
      return "รูปแบบวันที่ไม่ถูกต้อง";
    }
  };

  // Get view statistics for summary
  const getViewStatistics = () => {
    if (filters.view === 'daily') {
      const total = attendanceRecords.length;
      const present = attendanceRecords.filter(r => r.status === 'present').length;
      const late = attendanceRecords.filter(r => r.status === 'late').length;
      const absent = attendanceRecords.filter(r => r.status === 'absent').length;
      const earlyLeave = attendanceRecords.filter(r => r.status === 'early_leave').length;
      
      return { total, present, late, absent, earlyLeave };
    } else {
      const totalStudents = summaryData.length;
      const totalDays = summaryData.reduce((sum, s) => sum + s.total, 0);
      const presentDays = summaryData.reduce((sum, s) => sum + s.present, 0);
      const lateDays = summaryData.reduce((sum, s) => sum + s.late, 0);
      const absentDays = summaryData.reduce((sum, s) => sum + s.absent, 0);
      const earlyLeaveDays = summaryData.reduce((sum, s) => sum + s.early_leave, 0);
      
      return { 
        totalStudents, 
        totalDays, 
        presentDays, 
        lateDays, 
        absentDays, 
        earlyLeaveDays 
      };
    }
  };
  
  // Handle CSV Export - Direct download without modal
  const handleCsvExport = () => {
    const dataToExport = filters.view === 'daily' ? attendanceRecords : summaryData;
    if (dataToExport.length === 0) {
      showNotification('error', 'ไม่มีข้อมูลสำหรับส่งออก');
      return;
    }

    const escapeCsvCell = (cell) => {
      const strCell = cell === null || cell === undefined ? '' : String(cell);
      if (strCell.includes(',') || strCell.includes('"') || strCell.includes('\n')) {
        return `"${strCell.replace(/"/g, '""')}"`;
      }
      return strCell;
    };
    
    let headers, rows;

    if (filters.view === 'daily') {
      headers = ['รหัสนักเรียน', 'ชื่อ-นามสกุล', 'ชั้น', 'ห้อง', 'วันที่', 'เวลาเข้า', 'เวลาออก', 'สถานะ'];
      rows = dataToExport.map(rec => [
        escapeCsvCell(rec.student_id || ''),
        escapeCsvCell(rec.student_name || ''),
        escapeCsvCell(rec.grade || ''),
        escapeCsvCell(rec.classroom || ''),
        escapeCsvCell(rec.date || ''),
        escapeCsvCell(rec.check_in_time || ''),
        escapeCsvCell(rec.check_out_time || ''),
        escapeCsvCell(getStatusText(rec.status) || '')
      ].join(','));
    } else { // monthly or yearly
      headers = ['รหัสนักเรียน', 'ชื่อ-นามสกุล', 'ชั้น', 'ห้อง', 'มา (วัน)', 'สาย (วัน)', 'ขาด (วัน)', 'ออกก่อน (วัน)', 'รวม (วัน)'];
      rows = dataToExport.map(rec => [
        escapeCsvCell(rec.student_id || ''),
        escapeCsvCell(rec.student_name || ''),
        escapeCsvCell(rec.grade || ''),
        escapeCsvCell(rec.classroom || ''),
        escapeCsvCell(rec.present || 0),
        escapeCsvCell(rec.late || 0),
        escapeCsvCell(rec.absent || 0),
        escapeCsvCell(rec.early_leave || 0),
        escapeCsvCell(rec.total || 0)
      ].join(','));
    }
    
    const csvRows = [headers.join(','), ...rows];
    const csvString = csvRows.join('\n');
    
    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
    
    // Generate filename
    let filename = `attendance_${filters.view}_`;
    if (filters.view === 'daily') filename += filters.date;
    else if (filters.view === 'monthly') filename += `${filters.year}-${filters.month}`;
    else if (filters.view === 'yearly') filename += filters.year;
    filename += '.csv';

    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url); // Clean up
    }
    
    showNotification('success', 'ดาวน์โหลดข้อมูลสำเร็จ');
  };

  // Helper functions for status display
  const getStatusText = (status) => {
    const statusMap = { 'present': 'มาตรงเวลา', 'late': 'มาสาย', 'absent': 'ขาด', 'early_leave': 'ออกก่อนเวลา' };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = { 'present': 'text-green-600', 'late': 'text-yellow-600', 'absent': 'text-red-600', 'early_leave': 'text-orange-600' };
    return colorMap[status] || 'text-gray-600';
  };

  const getStatusBgColor = (status) => {
    const colorMap = { 'present': 'bg-green-100', 'late': 'bg-yellow-100', 'absent': 'bg-red-100', 'early_leave': 'bg-orange-100' };
    return colorMap[status] || 'bg-gray-100';
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
  };

  // CORRECTED: Clear all filters and reset to the current date
  const clearFilters = () => {
    setFilters({
      view: 'daily',
      date: new Date().toISOString().split('T')[0], // Reset to today's date
      month: String(new Date().getMonth() + 1).padStart(2, '0'), // Reset to current month
      year: new Date().getFullYear(), // Reset to current year
      grade: '',
      classroom: '',
      status: '',
      search: ''
    });
    setSearchTerm('');
    if (searchTimeout) {
      clearTimeout(searchTimeout);
      setSearchTimeout(null);
    }
  };

  // Get unique classrooms for filter
  const getUniqueClassrooms = () => {
    const classrooms = [...new Set(students.map(student => student.classroom).filter(Boolean))];
    return classrooms.sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  };

  // Filter data based on search and current filters
  const getFilteredData = () => {
    return filters.view === 'daily' ? attendanceRecords : summaryData;
  };

  const filteredData = getFilteredData();
  const stats = getViewStatistics();

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const renderLoading = () => (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      <span className="ml-2">กำลังโหลดข้อมูล...</span>
    </div>
  );

  const renderError = () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center text-red-600">
        <AlertCircle className="w-12 h-12 mx-auto mb-4" />
        <p>{error}</p>
        <button onClick={fetchData} className="mt-4 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700">ลองใหม่</button>
      </div>
    </div>
  );

  // Statistics Cards Component
  const StatisticsCards = () => {
    if (filters.view === 'daily') {
      return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">ทั้งหมด</p>
                <p className="text-2xl font-bold text-blue-800">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">มาตรงเวลา</p>
                <p className="text-2xl font-bold text-green-800">{stats.present}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">มาสาย</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.late}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">ขาด</p>
                <p className="text-2xl font-bold text-red-800">{stats.absent}</p>
              </div>
              <UserX className="h-8 w-8 text-red-500" />
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">ออกก่อน</p>
                <p className="text-2xl font-bold text-orange-800">{stats.earlyLeave}</p>
              </div>
              <Timer className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">นักเรียน</p>
                <p className="text-2xl font-bold text-blue-800">{stats.totalStudents}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">รวม (วัน)</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalDays}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-gray-500" />
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">มา (วัน)</p>
                <p className="text-2xl font-bold text-green-800">{stats.presentDays}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">สาย (วัน)</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.lateDays}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">ขาด (วัน)</p>
                <p className="text-2xl font-bold text-red-800">{stats.absentDays}</p>
              </div>
              <UserX className="h-8 w-8 text-red-500" />
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">ออกก่อน (วัน)</p>
                <p className="text-2xl font-bold text-orange-800">{stats.earlyLeaveDays}</p>
              </div>
              <Timer className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>
      );
    }
  };

  if (loading) return renderLoading();
  if (error) return renderError();

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
  const months = [
    { value: '01', name: 'มกราคม' }, { value: '02', name: 'กุมภาพันธ์' }, { value: '03', name: 'มีนาคม' },
    { value: '04', name: 'เมษายน' }, { value: '05', name: 'พฤษภาคม' }, { value: '06', name: 'มิถุนายน' },
    { value: '07', name: 'กรกฎาคม' }, { value: '08', name: 'สิงหาคม' }, { value: '09', name: 'กันยายน' },
    { value: '10', name: 'ตุลาคม' }, { value: '11', name: 'พฤศจิกายน' }, { value: '12', name: 'ธันวาคม' }
  ];

  const gradeOptions = [
    { value: '1', label: 'ประถมศึกษาปีที่ 1' },
    { value: '2', label: 'ประถมศึกษาปีที่ 2' },
    { value: '3', label: 'ประถมศึกษาปีที่ 3' },
    { value: '4', label: 'ประถมศึกษาปีที่ 4' },
    { value: '5', label: 'ประถมศึกษาปีที่ 5' },
    { value: '6', label: 'ประถมศึกษาปีที่ 6' }
  ];

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  {filters.view === 'daily' ? <CalendarDays size={24} /> : 
                   filters.view === 'monthly' ? <Calendar size={24} /> : 
                   <TrendingUp size={24} />}
                  ตรวจสอบการเข้า-ออก
                  {filters.view === 'daily' && ' (รายวัน)'}
                  {filters.view === 'monthly' && ' (รายเดือน)'}
                  {filters.view === 'yearly' && ' (รายปี)'}
                </h1>
                <p className="text-orange-100 text-sm mt-1">
                  ช่วงเวลา: {getCurrentPeriodText()}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-orange-100">
                  {filters.view === 'daily' ? 
                    `${filteredData.length} รายการ` : 
                    `${stats.totalStudents} นักเรียน`
                  }
                </span>
                <button onClick={fetchData} className="p-2 hover:bg-orange-600 rounded transition-colors" title="รีเฟรช">
                  <RefreshCw size={16} />
                </button>
                {/* Export Button */}
                <button
                  onClick={handleCsvExport}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-2"
                >
                  <Download size={16} />
                  ส่งออก CSV
                </button>
              </div>
            </div>
          </div>
          
          
          <div className='p-6'>
            {/* Statistics Cards */}
            <StatisticsCards />

            {/* Search and Filters Section */}
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาด้วยชื่อ นามสกุล หรือรหัสนักเรียน..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
                />
              </div>

              {/* View Selection */}
              <div className="flex gap-2">
                
                <button 
                  onClick={() => handleFilterChange('view', 'daily')} 
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    filters.view === 'daily' ? 'bg-orange-500 text-white shadow' : 'bg-white hover:bg-gray-200 border border-gray-300'
                  }`}
                >
                  รายวัน
                </button>
                <button 
                  onClick={() => handleFilterChange('view', 'monthly')} 
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    filters.view === 'monthly' ? 'bg-orange-500 text-white shadow' : 'bg-white hover:bg-gray-200 border border-gray-300'
                  }`}
                >
                  รายเดือน
                </button>
                <button 
                  onClick={() => handleFilterChange('view', 'yearly')} 
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    filters.view === 'yearly' ? 'bg-orange-500 text-white shadow' : 'bg-white hover:bg-gray-200 border border-gray-300'
                  }`}
                >
                  รายปี
                </button>
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {/* Time Filters */}
                {filters.view === 'daily' && (
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 mb-1">เลือกวันที่</label>
                    <input 
                      type="date" 
                      value={filters.date} 
                      onChange={(e) => handleFilterChange('date', e.target.value)} 
                      className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    />
                  </div>
                )}
                {filters.view === 'monthly' && (
                  <>
                    <div className="flex flex-col">
                      <label className="text-xs text-gray-600 mb-1">เลือกเดือน</label>
                      <select 
                        value={filters.month} 
                        onChange={(e) => handleFilterChange('month', e.target.value)} 
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                      >
                          {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs text-gray-600 mb-1">เลือกปี</label>
                      <select 
                        value={filters.year} 
                        onChange={(e) => handleFilterChange('year', e.target.value)} 
                        className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                      >
                          {years.map(y => <option key={y} value={y}>{y + 543}</option>)}
                      </select>
                    </div>
                  </>
                )}
                {filters.view === 'yearly' && (
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 mb-1">เลือกปี</label>
                    <select 
                      value={filters.year} 
                      onChange={(e) => handleFilterChange('year', e.target.value)} 
                      className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    >
                        {years.map(y => <option key={y} value={y}> {y + 543}</option>)}
                    </select>
                  </div>
                )}
                
                {/* Grade Filter */}
                <div className="flex flex-col">
                  <label className="text-xs text-gray-600 mb-1">ชั้นเรียน</label>
                  <select 
                    value={filters.grade} 
                    onChange={(e) => handleFilterChange('grade', e.target.value)} 
                    className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ทุกชั้นเรียน</option>
                    {gradeOptions.map(option => (
                      <option key={option.value} value={option.value}>ป.{option.value}</option>
                    ))}
                  </select>
                </div>

                {/* Classroom Filter */}
                <div className="flex flex-col">
                  <label className="text-xs text-gray-600 mb-1">ห้องเรียน</label>
                  <select 
                    value={filters.classroom} 
                    onChange={(e) => handleFilterChange('classroom', e.target.value)} 
                    className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400" 
                    disabled={!filters.grade}
                  >
                    <option value="">ทุกห้อง</option>
                    {gradeClassrooms.map(room => (
                      <option key={room} value={room}>ห้อง {room}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter - only for daily view */}
                {filters.view === 'daily' && (
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 mb-1">สถานะ</label>
                    <select 
                      value={filters.status} 
                      onChange={(e) => handleFilterChange('status', e.target.value)} 
                      className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    >
                      <option value="">ทุกสถานะ</option>
                      <option value="present">มาตรงเวลา</option>
                      <option value="late">มาสาย</option>
                      <option value="absent">ขาด</option>
                      <option value="early_leave">ออกก่อนเวลา</option>
                    </select>
                  </div>
                )}

                {/* Clear Filters Button */}
                <div className="flex flex-col justify-end">
                  <button
                    onClick={clearFilters}
                    className="px-3 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <Filter size={16} />
                    ล้างตัวกรอง
                  </button>
                </div>
              </div>
              
              {/* Active Filters Display */}
              {(filters.grade || filters.classroom || filters.status || filters.search) && (
                <div className="flex flex-wrap gap-2 p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-blue-700">ตัวกรองที่ใช้:</span>
                  {filters.search && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ค้นหา: "{filters.search}"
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
                  {filters.status && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      สถานะ: {getStatusText(filters.status)}
                    </span>
                  )}
                </div>
              )}

              
            </div>
            
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {filters.view === 'daily' ? (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          นักเรียน
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ชั้นเรียน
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
                      </>
                    ) : (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          นักเรียน
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ชั้นเรียน
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          มา (วัน)
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          สาย (วัน)
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ขาด (วัน)
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ออกก่อน (วัน)
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          รวม (วัน)
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          เปอร์เซ็นต์การเข้าเรียน
                        </th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.length === 0 ? (
                    <tr>
                      <td colSpan={filters.view === 'daily' ? 7 : 8} className="px-6 py-12 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <AlertCircle className="h-12 w-12 text-gray-300" />
                          <div>
                            <p className="text-lg font-medium">ไม่พบข้อมูล</p>
                            <p className="text-sm">
                              {filters.search || Object.values(filters).some(f => f && !['daily', 'monthly', 'yearly'].includes(f)) 
                                ? 'ไม่มีข้อมูลที่ตรงกับเงื่อนไขการค้นหา' 
                                : `ไม่มีข้อมูลการเข้าเรียนสำหรับ ${getCurrentPeriodText()}`
                              }
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentData.map((record, index) => (
                      <tr key={record.id || record.student_id || index} className="hover:bg-gray-50">
                        {filters.view === 'daily' ? (
                          <>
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
                                  <div className="text-sm text-gray-500 font-mono">
                                    {record.student_id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ป.{record.grade}/{record.classroom}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {record.date ? new Date(record.date + 'T00:00:00').toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                              {record.check_in_time || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                              {record.check_out_time || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBgColor(record.status)} ${getStatusColor(record.status)}`}>
                                {getStatusText(record.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button className="text-blue-600 hover:text-blue-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50">
                                <Edit size={14} />
                                แก้ไข
                              </button>
                            </td>
                          </>
                        ) : (
                          <>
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
                                  <div className="text-sm text-gray-500 font-mono">
                                    {record.student_id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ป.{record.grade}/{record.classroom}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-green-600 font-semibold">
                              {record.present || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-yellow-600 font-semibold">
                              {record.late || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-red-600 font-semibold">
                              {record.absent || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-orange-600 font-semibold">
                              {record.early_leave || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center font-bold">
                              {record.total || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              {record.total > 0 ? (
                                <div className="flex items-center justify-center">
                                  <div className={`px-2 py-1 rounded-full text-sm font-semibold ${
                                    ((record.present + record.late) / record.total) >= 0.8 
                                      ? 'bg-green-100 text-green-800'
                                      : ((record.present + record.late) / record.total) >= 0.6
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {Math.round(((record.present + record.late) / record.total) * 100)}%
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredData.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-700">
                  แสดง {startIndex + 1} ถึง {Math.min(endIndex, filteredData.length)} จาก {filteredData.length} รายการ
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
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let page;
                      if (totalPages <= 5) {
                        page = i + 1;
                      } else if (currentPage <= 3) {
                        page = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        page = totalPages - 4 + i;
                      } else {
                        page = currentPage - 2 + i;
                      }
                      
                      return (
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
                      );
                    })}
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default AttendanceCheck;