import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, User, TrendingUp, TrendingDown, AlertCircle, 
  Download, Filter, Search, ChevronDown, BarChart3, PieChart, 
  Activity, UserCheck, UserX, Timer, RefreshCw, ChevronLeft, ChevronRight,
  CheckCircle, X, AlertTriangle, CalendarDays, Award, Target
} from 'lucide-react';

const MyAttendance = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // State สำหรับข้อมูลนักเรียน
  const [studentInfo, setStudentInfo] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState({});
  const [filters, setFilters] = useState({
    month: new Date().toISOString().slice(0, 7), // YYYY-MM format
    year: new Date().getFullYear(),
    status: ''
  });

  // State สำหรับสถิติ
  const [stats, setStats] = useState({
    totalDays: 0,
    presentDays: 0,
    lateDays: 0,
    absentDays: 0,
    earlyLeaveDays: 0,
    attendanceRate: 0
  });

  // State สำหรับการแสดงผล
  const [view, setView] = useState('summary'); // 'summary', 'calendar', 'records'
  const [selectedDate, setSelectedDate] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

  // ดึงข้อมูลเมื่อ component mount หรือ filter เปลี่ยน
  useEffect(() => {
    fetchData();
  }, [filters.month, filters.year, filters.status]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access');
      const studentId = localStorage.getItem('student_id'); // หรือดึงจาก context/redux

      if (!token) {
        setError('ไม่พบข้อมูลยืนยันตัวตน กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        setLoading(false);
        return;
      }

      if (!studentId) {
        setError('ไม่พบรหัสนักเรียน กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        setLoading(false);
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const fetchWithAuth = async (url) => {
        const response = await fetch(url, { headers });
        if (response.status === 401) {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          localStorage.removeItem('student_id');
          throw new Error('401');
        }
        if (!response.ok) {
          throw new Error(`Failed to fetch from ${url}: Status ${response.status}`);
        }
        return response.json();
      };

      // --- เริ่มการดึงข้อมูล ---

      // ดึงข้อมูลนักเรียน
      const studentData = await fetchWithAuth(`http://127.0.0.1:8000/students/${studentId}/`);
      setStudentInfo(studentData);

      // สร้าง query string สำหรับ filter
      const queryParams = new URLSearchParams();
      queryParams.append('student', studentId);
      if (filters.month) {
        const [year, month] = filters.month.split('-');
        queryParams.append('year', year);
        queryParams.append('month', month);
      }
      if (filters.status) queryParams.append('status', filters.status);

      // ดึงข้อมูลการเข้าเรียนของนักเรียน
      const attendanceData = await fetchWithAuth(`http://127.0.0.1:8000/attendance/student-records/?${queryParams}`);
      const records = Array.isArray(attendanceData) ? attendanceData : (attendanceData.results || []);
      
      const transformedRecords = records.map(record => ({
        id: record.id,
        date: record.date || record.attendance_date,
        check_in_time: record.check_in_time || record.check_in || null,
        check_out_time: record.check_out_time || record.check_out || null,
        status: record.status || 'present',
        late_minutes: record.late_minutes || 0,
        note: record.note || ''
      })).sort((a, b) => new Date(b.date) - new Date(a.date));

      setAttendanceRecords(transformedRecords);

      // ดึงสถิติรายเดือน
      const statsData = await fetchWithAuth(`http://127.0.0.1:8000/attendance/student-stats/?student=${studentId}&year=${filters.year}`);
      setMonthlyStats(statsData || {});

      // คำนวณสถิติสำหรับเดือนปัจจุบัน
      calculateStats(transformedRecords);

      showNotification('success', 'โหลดข้อมูลสำเร็จ');

    } catch (err) {
      if (err.message === '401') {
        setError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
        showNotification('error', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
      } else {
        console.error('Error fetching data:', err);
        setError('ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อ');
        showNotification('error', 'ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อ');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (records) => {
    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'present').length;
    const lateDays = records.filter(r => r.status === 'late').length;
    const absentDays = records.filter(r => r.status === 'absent').length;
    const earlyLeaveDays = records.filter(r => r.status === 'early_leave').length;
    
    const attendanceRate = totalDays > 0 ? Math.round(((presentDays + lateDays) / totalDays) * 100) : 0;

    setStats({
      totalDays,
      presentDays,
      lateDays,
      absentDays,
      earlyLeaveDays,
      attendanceRate
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      'present': 'มาตรงเวลา',
      'late': 'มาสาย',
      'absent': 'ขาด',
      'early_leave': 'ออกก่อนเวลา'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'present': 'text-green-600',
      'late': 'text-yellow-600',
      'absent': 'text-red-600',
      'early_leave': 'text-orange-600'
    };
    return colorMap[status] || 'text-gray-600';
  };

  const getStatusBgColor = (status) => {
    const colorMap = {
      'present': 'bg-green-100',
      'late': 'bg-yellow-100',
      'absent': 'bg-red-100',
      'early_leave': 'bg-orange-100'
    };
    return colorMap[status] || 'bg-gray-100';
  };

  const handleExport = async () => {
    try {
      const csvContent = [
        ['วันที่', 'เวลาเข้า', 'เวลาออก', 'สถานะ', 'หมายเหตุ'],
        ...attendanceRecords.map(record => [
          record.date,
          record.check_in_time || '-',
          record.check_out_time || '-',
          getStatusText(record.status),
          record.note || '-'
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `my_attendance_${filters.month}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
      showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
    } catch (error) {
      console.error('Export failed:', error);
      showNotification('error', 'ไม่สามารถส่งออกข้อมูลได้');
    }
  };

  // Generate calendar days for current month
  const generateCalendarDays = () => {
    const [year, month] = filters.month.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const record = attendanceRecords.find(r => r.date === dateStr);
      days.push({ day, date: dateStr, record });
    }
    
    return days;
  };

  // Pagination logic
  const totalPages = Math.ceil(attendanceRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = attendanceRecords.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-red-600">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p>{error}</p>
          <button 
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }

  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-6 px-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <User size={24}/>
                </div>
                <div>
                  <h1 className="text-2xl font-bold">ประวัติการเข้าเรียนของฉัน</h1>
                  {studentInfo && (
                    <p className="text-orange-100 mt-1">
                      {studentInfo.first_name} {studentInfo.last_name} | 
                      รหัส: {studentInfo.student_id} | 
                      ป.{studentInfo.grade}/{studentInfo.classroom}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchData}
                  className="p-2 hover:bg-orange-600 rounded transition-colors"
                  title="รีเฟรช"
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  ส่งออก CSV
                </button>
              </div>
            </div>
          </div>
          
          <div className='p-6'>
            {/* Filter Bar */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 border">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">เดือน/ปี</label>
                  <input
                    type="month"
                    value={filters.month}
                    onChange={(e) => setFilters({...filters, month: e.target.value})}
                    className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                    className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 w-full"
                  >
                    <option value="">ทุกสถานะ</option>
                    <option value="present">มาตรงเวลา</option>
                    <option value="late">มาสาย</option>
                    <option value="absent">ขาด</option>
                    <option value="early_leave">ออกก่อนเวลา</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setFilters({
                      month: new Date().toISOString().slice(0, 7),
                      year: new Date().getFullYear(),
                      status: ''
                    })}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
                  >
                    <X size={16} />
                    ล้างตัวกรอง
                  </button>
                </div>
              </div>
            </div>

            {/* View Tabs */}
            <div className="bg-gray-50 rounded-xl border p-1 mb-6 inline-flex">
              <button
                onClick={() => setView('summary')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'summary' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 size={16} />
                  สรุปผล
                </div>
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'calendar' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  ปฏิทิน
                </div>
              </button>
              <button
                onClick={() => setView('records')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'records' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Activity size={16} />
                  บันทึกรายการ
                </div>
              </button>
            </div>

            {/* Summary View */}
            {view === 'summary' && (
              <div className="space-y-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl border-l-4 border-l-green-500 p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm">มาตรงเวลา</p>
                        <p className="text-3xl font-bold text-green-600">{stats.presentDays}</p>
                        <p className="text-sm text-gray-400 mt-1">วัน</p>
                      </div>
                      <div className="bg-green-100 p-3 rounded-lg">
                        <UserCheck className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-l-4 border-l-yellow-500 p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm">มาสาย</p>
                        <p className="text-3xl font-bold text-yellow-600">{stats.lateDays}</p>
                        <p className="text-sm text-gray-400 mt-1">วัน</p>
                      </div>
                      <div className="bg-yellow-100 p-3 rounded-lg">
                        <Timer className="w-6 h-6 text-yellow-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-l-4 border-l-red-500 p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm">ขาดเรียน</p>
                        <p className="text-3xl font-bold text-red-600">{stats.absentDays}</p>
                        <p className="text-sm text-gray-400 mt-1">วัน</p>
                      </div>
                      <div className="bg-red-100 p-3 rounded-lg">
                        <UserX className="w-6 h-6 text-red-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-l-4 border-l-orange-500 p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm">เปอร์เซ็นต์เข้าเรียน</p>
                        <p className="text-3xl font-bold text-orange-600">{stats.attendanceRate}%</p>
                        <p className="text-sm text-gray-400 mt-1">อัตราการมาเรียน</p>
                      </div>
                      <div className="bg-orange-100 p-3 rounded-lg">
                        <Target className="w-6 h-6 text-orange-600" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attendance Rate Progress */}
                <div className="bg-white rounded-xl border p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-orange-600" />
                    อัตราการเข้าเรียน
                  </h3>
                  <div className="relative">
                    <div className="flex justify-between text-sm mb-2">
                      <span>0%</span>
                      <span className="font-medium">{stats.attendanceRate}%</span>
                      <span>100%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className={`h-4 rounded-full transition-all duration-1000 ${
                          stats.attendanceRate >= 90 ? 'bg-green-500' :
                          stats.attendanceRate >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${stats.attendanceRate}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-center mt-2">
                      <span className={`text-sm font-medium ${
                        stats.attendanceRate >= 90 ? 'text-green-600' :
                        stats.attendanceRate >= 75 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {stats.attendanceRate >= 90 ? 'ยอดเยี่ยม!' :
                         stats.attendanceRate >= 75 ? 'ดี' : 'ต้องปรับปรุง'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Weekly Pattern */}
                <div className="bg-white rounded-xl border p-6">
                  <h3 className="text-lg font-semibold mb-4">รูปแบบการเข้าเรียนรายสัปดาห์</h3>
                  <div className="grid grid-cols-7 gap-2">
                    {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((day, index) => (
                      <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700">{day}</div>
                        <div className="mt-2 h-20 flex items-end justify-center">
                          <div 
                            className="bg-orange-300 rounded-t w-6 transition-all duration-500"
                            style={{ height: `${Math.random() * 60 + 20}px` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Calendar View */}
            {view === 'calendar' && (
              <div className="bg-white rounded-xl border p-6">
                <h3 className="text-lg font-semibold mb-4">ปฏิทินการเข้าเรียน - {filters.month}</h3>
                
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 mb-4">
                  {['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'].map(day => (
                    <div key={day} className="p-3 text-center font-medium text-gray-700 bg-gray-100 rounded">
                      {day}
                    </div>
                  ))}
                  
                  {calendarDays.map((day, index) => (
                    <div 
                      key={index} 
                      className={`p-3 h-16 border rounded cursor-pointer transition-all ${
                        day ? 'hover:bg-gray-50' : ''
                      }`}
                      onClick={() => day && setSelectedDate(day.date)}
                    >
                      {day && (
                        <>
                          <div className="text-sm font-medium">{day.day}</div>
                          {day.record && (
                            <div className={`mt-1 w-2 h-2 rounded-full ${
                              day.record.status === 'present' ? 'bg-green-500' :
                              day.record.status === 'late' ? 'bg-yellow-500' :
                              day.record.status === 'absent' ? 'bg-red-500' :
                              'bg-orange-500'
                            }`}></div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>มาตรงเวลา</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span>มาสาย</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>ขาด</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span>ออกก่อนเวลา</span>
                  </div>
                </div>
              </div>
            )}

            {/* Records View */}
            {view === 'records' && (
              <div className="bg-white rounded-xl border overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                  <h3 className="text-lg font-semibold">บันทึกการเข้าเรียน ({attendanceRecords.length} รายการ)</h3>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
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
                          หมายเหตุ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentRecords.length > 0 ? currentRecords.map((record, index) => (
                        <tr key={record.id || index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {new Date(record.date).toLocaleDateString('th-TH')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.check_in_time || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.check_out_time || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBgColor(record.status)} ${getStatusColor(record.status)}`}>
                              {getStatusText(record.status)}
                            </span>
                            {record.status === 'late' && record.late_minutes > 0 && (
                              <div className="text-xs text-gray-500 mt-1">
                                สาย {record.late_minutes} นาที
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {record.note || '-'}
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                            <div className="flex flex-col items-center gap-2">
                              <CalendarDays className="w-8 h-8 text-gray-300" />
                              <span>ไม่พบบันทึกการเข้าเรียนในช่วงเวลานี้</span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {attendanceRecords.length > 0 && totalPages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t">
                    <div className="text-sm text-gray-700">
                      แสดง {startIndex + 1} ถึง {Math.min(endIndex, attendanceRecords.length)} จาก {attendanceRecords.length} รายการ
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
            )}

            {/* Selected Date Modal */}
            {selectedDate && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setSelectedDate(null)}>
                <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">
                      รายละเอียดวันที่ {new Date(selectedDate).toLocaleDateString('th-TH')}
                    </h3>
                    <button 
                      onClick={() => setSelectedDate(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  {(() => {
                    const record = attendanceRecords.find(r => r.date === selectedDate);
                    if (!record) {
                      return (
                        <div className="text-center py-8 text-gray-500">
                          <CalendarDays className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                          <p>ไม่มีข้อมูลการเข้าเรียนในวันนี้</p>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">สถานะ:</span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBgColor(record.status)} ${getStatusColor(record.status)}`}>
                            {getStatusText(record.status)}
                          </span>
                        </div>
                        
                        {record.check_in_time && (
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-600">เวลาเข้า:</span>
                            <span className="font-medium">{record.check_in_time}</span>
                          </div>
                        )}
                        
                        {record.check_out_time && (
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-600">เวลาออก:</span>
                            <span className="font-medium">{record.check_out_time}</span>
                          </div>
                        )}
                        
                        {record.status === 'late' && record.late_minutes > 0 && (
                          <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                            <span className="text-yellow-700">เวลาที่มาสาย:</span>
                            <span className="font-medium text-yellow-700">{record.late_minutes} นาที</span>
                          </div>
                        )}
                        
                        {record.note && (
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <span className="text-blue-700 font-medium">หมายเหตุ:</span>
                            <p className="text-blue-600 mt-1">{record.note}</p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Achievement Section */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl p-6">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8" />
              <div>
                <h4 className="font-bold">นักเรียนดีเด่น</h4>
                <p className="text-green-100 text-sm">มาเรียนครบ 30 วันติดต่อกัน</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-6">
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8" />
              <div>
                <h4 className="font-bold">เป้าหมายต่อไป</h4>
                <p className="text-blue-100 text-sm">เข้าเรียนให้ได้ 95% ในเทอมนี้</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8" />
              <div>
                <h4 className="font-bold">สถิติดีขึ้น</h4>
                <p className="text-purple-100 text-sm">ลดการมาสายลง 50% จากเดือนที่แล้ว</p>
              </div>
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

export default MyAttendance;