
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, TrendingUp, TrendingDown, AlertCircle, Download, Filter, Search, ChevronDown, BarChart3, PieChart, Activity, UserCheck, UserX, Timer } from 'lucide-react';

const DailyCheck = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State สำหรับข้อมูลต่างๆ
  const [todaySummary, setTodaySummary] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    period: 'today', // 'today', 'monthly', 'yearly'
    grade: '',
    classroom: '',
    status: '',
    search: ''
  });

  // State สำหรับห้องเรียน
  const [classrooms, setClassrooms] = useState([]);
  const [gradeClassrooms, setGradeClassrooms] = useState([]);

  // Stateสำหรับสถิติ
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    late: 0,
    absent: 0,
    earlyLeave: 0
  });

  // State สำหรับการแสดงผล
  const [view, setView] = useState('dashboard'); // 'dashboard', 'table', 'chart'

  // ดึงข้อมูลเมื่อ component mount หรือ filter เปลี่ยน
  useEffect(() => {
    fetchData();
  }, [filters.date, filters.period]); // Re-fetch from API only when date range changes

  // อัปเดตรายชื่อห้องเมื่อข้อมูลนักเรียนหรือชั้นเรียนเปลี่ยน
  useEffect(() => {
    if (students.length > 0) {
      const allClassrooms = [...new Set(students.map(s => s.classroom).filter(Boolean))].sort();
      setClassrooms(allClassrooms);

      if (filters.grade) {
        const filteredClassrooms = [...new Set(
          students
            .filter(s => String(s.grade) === String(filters.grade))
            .map(s => s.classroom)
            .filter(Boolean)
        )].sort();
        setGradeClassrooms(filteredClassrooms);
      } else {
        setGradeClassrooms(allClassrooms);
      }
    }
  }, [students, filters.grade]);
  
  // รีเซ็ตค่าห้องเมื่อไม่ได้เลือกชั้นเรียน
  useEffect(() => {
    if (!filters.grade) {
      setFilters(prevFilters => ({...prevFilters, classroom: ''}));
    }
  }, [filters.grade]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access');

      if (!token) {
        setError('ไม่พบข้อมูลยืนยันตัวตน กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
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
          throw new Error('401');
        }
        if (!response.ok) {
          throw new Error(`Failed to fetch from ${url}: Status ${response.status}`);
        }
        return response.json();
      };

      // --- เริ่มการดึงข้อมูล ---

      // ดึงข้อมูลนักเรียนก่อน (สำคัญ)
      const studentsData = await fetchWithAuth('http://127.0.0.1:8000/students/');
      const studentsList = Array.isArray(studentsData) ? studentsData : (studentsData.results || []);
      setStudents(studentsList);

      // กำหนดช่วงวันที่ตาม period ที่เลือก
      let dateFrom, dateTo;
      const today = new Date();
      
      if (filters.period === 'today') {
        dateFrom = filters.date;
        dateTo = filters.date;
      } else if (filters.period === 'monthly') {
        const selectedDate = new Date(filters.date);
        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth() + 1;
        dateFrom = `${year}-${month.toString().padStart(2, '0')}-01`;
        dateTo = `${year}-${month.toString().padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;
      } else if (filters.period === 'yearly') {
        const selectedDate = new Date(filters.date);
        const year = selectedDate.getFullYear();
        dateFrom = `${year}-01-01`;
        dateTo = `${year}-12-31`;
      }

      // ดึงข้อมูลสรุปการเข้าเรียนตามช่วงวันที่
      try {
        const summaryResponse = await fetchWithAuth(
          `http://127.0.0.1:8000/attendance/?date_from=${dateFrom}&date_to=${dateTo}`
        );
        
        const records = Array.isArray(summaryResponse) ? summaryResponse : (summaryResponse.results || []);
        
        // **คำนวณสถิติจากข้อมูลที่ยังไม่กรอง**
        const presentCount = records.filter(r => r.status === 'present').length;
        const lateCount = records.filter(r => r.status === 'late').length;
        const absentCount = records.filter(r => r.status === 'absent').length;
        const earlyLeaveCount = records.filter(r => r.status === 'early_leave').length;
        
        setStats({
          total: studentsList.length,
          present: presentCount,
          late: lateCount,
          absent: absentCount,
          earlyLeave: earlyLeaveCount
        });
        
        setAttendanceRecords(records);
      } catch (summaryError) {
        console.warn('Could not fetch summary data:', summaryError);
        setStats({ total: 0, present: 0, late: 0, absent: 0, earlyLeave: 0 });
        setAttendanceRecords([]);
      }

    } catch (err) {
      if (err.message === '401') {
        setError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
      } else {
        console.error('Error fetching data:', err);
        setError('ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อ');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (period) => {
    setFilters({...filters, period});
  };

  const calculatePercentage = (value, total) => {
    if (!total || total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  const getDataByGrade = () => {
    const gradeData = {};
    for (let i = 1; i <= 6; i++) {
      gradeData[i] = { grade: i, present: 0, late: 0, absent: 0, total: 0 };
    }
    students.forEach(student => {
      const grade = parseInt(student.grade);
      if (grade && gradeData[grade]) {
        gradeData[grade].total++;
      }
    });
    attendanceRecords.forEach(record => {
      const grade = parseInt(record.grade);
      if (grade && gradeData[grade]) {
        if (record.status === 'present') gradeData[grade].present++;
        else if (record.status === 'late') gradeData[grade].late++;
      }
    });
    for (let i = 1; i <= 6; i++) {
      gradeData[i].absent = Math.max(0, gradeData[i].total - (gradeData[i].present + gradeData[i].late));
    }
    return Object.values(gradeData);
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        alert('กรุณาเข้าสู่ระบบก่อนส่งออกข้อมูล');
        return;
      }

      let dateFrom, dateTo;
      if (filters.period === 'today') {
        dateFrom = filters.date;
        dateTo = filters.date;
      } else if (filters.period === 'monthly') {
        const selectedDate = new Date(filters.date);
        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth() + 1;
        dateFrom = `${year}-${month.toString().padStart(2, '0')}-01`;
        dateTo = `${year}-${month.toString().padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;
      } else if (filters.period === 'yearly') {
        const selectedDate = new Date(filters.date);
        const year = selectedDate.getFullYear();
        dateFrom = `${year}-01-01`;
        dateTo = `${year}-12-31`;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/scanning/export-scan-logs/?date_from=${dateFrom}&date_to=${dateTo}`, 
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance_report_${filters.period}_${filters.date}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        throw new Error('Export from API failed');
      }
    } catch (error) {
      console.error('Export failed, falling back to local export:', error);
      
      const csvHeader = ['วันที่', 'รหัสนักเรียน', 'ชื่อ-นามสกุล', 'ชั้น', 'ห้อง', 'เวลาเข้า', 'เวลาออก', 'สถานะ'];
      const csvData = attendanceRecords.map(record => [
        record.date || '', record.student_id || '', `"${record.student_name || ''}"`, `ป.${record.grade || ''}`,
        record.classroom || '', record.check_in_time || '-', record.check_out_time || '-', getStatusText(record.status)
      ]);
      const csvContent = [csvHeader, ...csvData].map(row => row.join(',')).join('\n');
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `attendance_report_${filters.period}_${filters.date}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getStatusText = (status) => ({ 'present': 'มาตรงเวลา', 'late': 'มาสาย', 'absent': 'ขาด', 'early_leave': 'ออกก่อนเวลา' }[status] || status || 'ไม่ระบุ');
  const getStatusColor = (status) => ({ 'present': 'text-green-600', 'late': 'text-yellow-600', 'absent': 'text-red-600', 'early_leave': 'text-orange-600' }[status] || 'text-gray-600');
  const getStatusBgColor = (status) => ({ 'present': 'bg-green-100', 'late': 'bg-yellow-100', 'absent': 'bg-red-100', 'early_leave': 'bg-orange-100' }[status] || 'bg-gray-100');
  
  const formatThaiDate = (dateString, period) => {
    const date = new Date(dateString);
    if (period === 'today') return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
    if (period === 'monthly') return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long' });
    if (period === 'yearly') return (date.getFullYear() + 543).toString();
    return dateString;
  };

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
          <p className="mb-4">{error}</p>
          <button onClick={fetchData} className="mt-4 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors">
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }
  
  // --- START: Filtering Logic ---
  // กรองข้อมูลตาม filter ที่เลือก (ยกเว้น status) เพื่อใช้ใน Dashboard
  const baseFilteredRecords = attendanceRecords.filter(record => {
      const gradeMatch = !filters.grade || String(record.grade) === String(filters.grade);
      const classroomMatch = !filters.classroom || record.classroom === filters.classroom;
      const searchMatch = !filters.search ||
        (record.student_name && record.student_name.toLowerCase().includes(filters.search.toLowerCase())) ||
        (String(record.student_id).toLowerCase().includes(filters.search.toLowerCase()));
      return gradeMatch && classroomMatch && searchMatch;
  });

  // กรอง status เพิ่ม สำหรับใช้ในตารางข้อมูล
  const finalFilteredRecords = baseFilteredRecords.filter(record => {
      const statusMatch = !filters.status || record.status === filters.status;
      return statusMatch;
  });
  
  // สร้าง list สำหรับแสดงผลใน Dashboard
  const lateStudents = baseFilteredRecords.filter(r => r.status === 'late');
  const absentStudents = baseFilteredRecords.filter(r => r.status === 'absent');
  // --- END: Filtering Logic ---

  const gradeData = getDataByGrade();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <BarChart3 size={24}/>
                  รายชื่อมาสาย-ขาด
                </h1>
                <p className="text-sm opacity-90 mt-1">
                  {filters.period === 'today' && `ข้อมูลวันที่ ${formatThaiDate(filters.date, 'today')}`}
                  {filters.period === 'monthly' && `ข้อมูลรายเดือน ${formatThaiDate(filters.date, 'monthly')}`}
                  {filters.period === 'yearly' && `ข้อมูลรายปี ${formatThaiDate(filters.date, 'yearly')}`}
                </p>
              </div>
              <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                <Download className="w-4 h-4" />
                ส่งออก CSV
              </button>
            </div>
          </div>
          
          <div className='p-6'>
            {/* Period Selector */}
            <div className="bg-gray-50 rounded-xl border p-4 mb-6">
              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex gap-2">
                  <button onClick={() => handlePeriodChange('today')} className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${filters.period === 'today' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700 hover:bg-orange-100'}`}>วันนี้</button>
                  <button onClick={() => handlePeriodChange('monthly')} className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${filters.period === 'monthly' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700 hover:bg-orange-100'}`}>รายเดือน</button>
                  <button onClick={() => handlePeriodChange('yearly')} className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${filters.period === 'yearly' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700 hover:bg-orange-100'}`}>รายปี</button>
                </div>
                <div className="mt-4 md:mt-0">
                  <label className="sr-only">เลือกช่วงเวลา</label>
                  <input
                    type={filters.period === 'yearly' ? 'number' : filters.period === 'monthly' ? 'month' : 'date'}
                    value={
                      filters.period === 'yearly' ? new Date(filters.date).getFullYear() 
                      : filters.period === 'monthly' ? filters.date.substring(0, 7)
                      : filters.date
                    }
                    onChange={(e) => {
                      if (filters.period === 'yearly') {
                        const year = parseInt(e.target.value);
                        if (year) setFilters({...filters, date: `${year}-01-01`});
                      } else if (filters.period === 'monthly') {
                        setFilters({...filters, date: `${e.target.value}-01`});
                      } else {
                        setFilters({...filters, date: e.target.value});
                      }
                    }}
                    className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min={filters.period === 'yearly' ? "2020" : undefined}
                    max={filters.period === 'yearly' ? "2100" : undefined}
                  />
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 border">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <select value={filters.grade} onChange={(e) => setFilters({...filters, grade: e.target.value})} className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                  <option value="">ทุกชั้น</option>
                  {[1,2,3,4,5,6].map(grade => (<option key={grade} value={grade}>ป.{grade}</option>))}
                </select>
                <select value={filters.classroom} onChange={(e) => setFilters({...filters, classroom: e.target.value})} className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" disabled={!filters.grade}>
                  <option value="">ทุกห้อง</option>
                  {gradeClassrooms.map(room => (<option key={room} value={room}>{room}</option>))}
                </select>
                <select value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})} className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                  <option value="">ทุกสถานะ</option>
                  <option value="present">มาตรงเวลา</option>
                  <option value="late">มาสาย</option>
                  <option value="absent">ขาด</option>
                  <option value="early_leave">ออกก่อนเวลา</option>
                </select>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="text" placeholder="ค้นหาชื่อ, รหัสนักเรียน..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="pl-10 pr-4 py-2 border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                </div>
              </div>
            </div>

            {/* View Tabs */}
            <div className="bg-gray-50 rounded-xl border p-1 mb-6 inline-flex">
              <button onClick={() => setView('dashboard')} className={`px-4 py-2 rounded-lg transition-colors ${view === 'dashboard' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'}`}>Dashboard</button>
              <button onClick={() => setView('table')} className={`px-4 py-2 rounded-lg transition-colors ${view === 'table' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'}`}>ตารางข้อมูล</button>
              <button onClick={() => setView('chart')} className={`px-4 py-2 rounded-lg transition-colors ${view === 'chart' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-orange-100'}`}>กราฟสถิติ</button>
            </div>

            {/* Dashboard View */}
            {view === 'dashboard' && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl border p-6"><div className="flex items-center justify-between"><div><p className="text-gray-500 text-sm">มาตรงเวลา</p><p className="text-3xl font-bold text-green-600">{stats.present}</p><p className="text-sm text-gray-400 mt-1">{calculatePercentage(stats.present, stats.total)}%</p></div><div className="bg-green-100 p-3 rounded-lg"><UserCheck className="w-6 h-6 text-green-600" /></div></div></div>
                  <div className="bg-white rounded-xl border p-6"><div className="flex items-center justify-between"><div><p className="text-gray-500 text-sm">มาสาย</p><p className="text-3xl font-bold text-yellow-600">{stats.late}</p><p className="text-sm text-gray-400 mt-1">{calculatePercentage(stats.late, stats.total)}%</p></div><div className="bg-yellow-100 p-3 rounded-lg"><Timer className="w-6 h-6 text-yellow-600" /></div></div></div>
                  <div className="bg-white rounded-xl border p-6"><div className="flex items-center justify-between"><div><p className="text-gray-500 text-sm">ขาดเรียน</p><p className="text-3xl font-bold text-red-600">{stats.absent}</p><p className="text-sm text-gray-400 mt-1">{calculatePercentage(stats.absent, stats.total)}%</p></div><div className="bg-red-100 p-3 rounded-lg"><UserX className="w-6 h-6 text-red-600" /></div></div></div>
                  <div className="bg-white rounded-xl border p-6"><div className="flex items-center justify-between"><div><p className="text-gray-500 text-sm">ออกก่อนเวลา</p><p className="text-3xl font-bold text-orange-600">{stats.earlyLeave}</p><p className="text-sm text-gray-400 mt-1">{calculatePercentage(stats.earlyLeave, stats.total)}%</p></div><div className="bg-orange-100 p-3 rounded-lg"><Clock className="w-6 h-6 text-orange-600" /></div></div></div>
                </div>

                {/* --- START: Late and Absent Lists --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Late Students List */}
                  <div className="bg-white rounded-xl border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-yellow-700">
                      <Timer className="w-5 h-5" />
                      รายชื่อนักเรียนมาสาย ({lateStudents.length} คน)
                    </h3>
                    <div className="max-h-72 overflow-y-auto space-y-2 pr-2">
                      {lateStudents.length > 0 ? (
                        lateStudents.map((record, index) => (
                          <div key={record.id || index} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg text-sm">
                            <div>
                              <p className="font-semibold text-gray-800">{record.student_name}</p>
                              <p className="text-gray-500">รหัส: {record.student_id} | ป.{record.grade}/{record.classroom}</p>
                            </div>
                            <span className="font-mono text-yellow-800 bg-yellow-200 px-2 py-1 rounded">{record.check_in_time}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-500 py-8">
                            <Timer className="w-10 h-10 mb-2 text-gray-300"/>
                            <p>ไม่มีนักเรียนมาสาย</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Absent Students List */}
                  <div className="bg-white rounded-xl border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-red-700">
                      <UserX className="w-5 h-5" />
                      รายชื่อนักเรียนขาดเรียน ({absentStudents.length} คน)
                    </h3>
                    <div className="max-h-72 overflow-y-auto space-y-2 pr-2">
                      {absentStudents.length > 0 ? (
                        absentStudents.map((record, index) => (
                          <div key={record.id || index} className="flex justify-between items-center p-3 bg-red-50 rounded-lg text-sm">
                            <div>
                              <p className="font-semibold text-gray-800">{record.student_name}</p>
                              <p className="text-gray-500">รหัส: {record.student_id} | ป.{record.grade}/{record.classroom}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-500 py-8">
                            <UserX className="w-10 h-10 mb-2 text-gray-300"/>
                            <p>ไม่มีนักเรียนขาดเรียน</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {/* --- END: Late and Absent Lists --- */}

                {/* Grade Summary */}
                <div className="bg-white rounded-xl border p-6">
                  <h3 className="text-lg font-semibold mb-4">สรุปตามชั้นเรียน</h3>
                  <div className="space-y-3">
                    {gradeData.map(grade => (
                      <div key={grade.grade} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3"><div className="bg-orange-100 px-3 py-1 rounded"><span className="text-orange-700 font-semibold">ป.{grade.grade}</span></div><span className="text-gray-600">รวม {grade.total} คน</span></div>
                        <div className="flex gap-4 text-sm"><span className="text-green-600">มา {grade.present}</span><span className="text-yellow-600">สาย {grade.late}</span><span className="text-red-600">ขาด {grade.absent}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Table View */}
            {view === 'table' && (
              <div className="bg-white rounded-xl border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">รหัสนักเรียน</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ชื่อ-นามสกุล</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ชั้น/ห้อง</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">เวลาเข้า</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">เวลาออก</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">สถานะ</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {finalFilteredRecords.length > 0 ? finalFilteredRecords.map((record, index) => (
                        <tr key={record.id || index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.student_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.student_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.grade ? `ป.${record.grade}` : ''}{record.classroom ? `/${record.classroom}` : ''}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.check_in_time || '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.check_out_time || '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBgColor(record.status)} ${getStatusColor(record.status)}`}>{getStatusText(record.status)}</span>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-500">ไม่พบข้อมูลที่ตรงกับตัวกรอง</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Chart View */}
            {view === 'chart' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border p-6"><h3 className="text-lg font-semibold mb-4">สัดส่วนการเข้าเรียน</h3><div className="relative h-64 flex items-center justify-center"><div className="text-center"><PieChart className="w-16 h-16 text-gray-300 mx-auto mb-2" /><p className="text-gray-500">กราฟแสดงสัดส่วน</p><div className="mt-4 space-y-2"><div className="flex items-center justify-center gap-2"><div className="w-4 h-4 bg-green-500 rounded"></div><span className="text-sm">มาเรียน {stats.present} คน</span></div><div className="flex items-center justify-center gap-2"><div className="w-4 h-4 bg-yellow-500 rounded"></div><span className="text-sm">มาสาย {stats.late} คน</span></div><div className="flex items-center justify-center gap-2"><div className="w-4 h-4 bg-red-500 rounded"></div><span className="text-sm">ขาดเรียน {stats.absent} คน</span></div></div></div></div></div>
                <div className="bg-white rounded-xl border p-6"><h3 className="text-lg font-semibold mb-4">การเข้าเรียนแยกตามชั้น</h3><div className="space-y-3">{gradeData.map(grade => { const presentPercent = calculatePercentage(grade.present, grade.total); return (<div key={grade.grade}><div className="flex justify-between text-sm mb-1"><span className="font-medium">ป.{grade.grade}</span><span className="text-gray-500">{grade.present}/{grade.total} คน</span></div><div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${presentPercent}%` }}></div></div></div>);})}</div></div>
                <div className="bg-white rounded-xl border p-6"><h3 className="text-lg font-semibold mb-4">การกระจายเวลาเข้าเรียน</h3><div className="space-y-2"><div className="flex justify-between items-center p-3 bg-green-50 rounded-lg"><span className="text-sm">05:30 - 08:00 (ตรงเวลา)</span><span className="font-semibold text-green-600">{stats.present} คน</span></div><div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg"><span className="text-sm">08:01 - 09:00 (สาย)</span><span className="font-semibold text-yellow-600">{stats.late} คน</span></div><div className="flex justify-between items-center p-3 bg-red-50 rounded-lg"><span className="text-sm">ไม่มาเรียน</span><span className="font-semibold text-red-600">{stats.absent} คน</span></div></div></div>
                <div className="bg-white rounded-xl border p-6"><h3 className="text-lg font-semibold mb-4">แนวโน้มการเข้าเรียน</h3><div className="flex items-center justify-center h-40"><div className="text-center"><Activity className="w-16 h-16 text-gray-300 mx-auto mb-2" /><p className="text-gray-500 text-sm">กำลังรวบรวมข้อมูลเพื่อแสดง</p><p className="text-gray-400 text-xs mt-1">แนวโน้มการเข้าเรียนรายสัปดาห์</p></div></div></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyCheck;
