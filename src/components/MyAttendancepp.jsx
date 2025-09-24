import React, { useState, useEffect } from 'react';
import { 
  Clock, Calendar, User, CheckCircle, XCircle, AlertTriangle, 
  Info, ChevronLeft, ChevronRight, Briefcase, Users, TrendingUp,
  AlertCircle, RefreshCw, Download
} from 'lucide-react';

const MyAttendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [studentInfo, setStudentInfo] = useState({
    id: null,
    student_id: '',
    first_name: '',
    last_name: '',
    grade: '',
    classroom: '',
    rfid_card_id: '',
    behavior_score: 100
  });
  const [summary, setSummary] = useState({
    total: 0,
    present: 0,
    late: 0,
    absent: 0,
    early_leave: 0
  });

  const thaiMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  // Function to show notification
  const showNotification = (type, message) => {
    // Create a temporary notification element
    const notification = document.createElement('div');
    notification.className = `fixed bottom-6 right-6 z-50 p-4 rounded-lg shadow-lg max-w-sm min-w-80 transform transition-all duration-300 ease-in-out ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    
    notification.innerHTML = `
      <div class="flex items-center gap-3">
        ${type === 'success' ? 
          '<CheckCircle size={20} class="flex-shrink-0" />' : 
          '<AlertTriangle size={20} class="flex-shrink-0" />'
        }
        <p class="text-sm font-medium flex-1">${message}</p>
        <button class="flex-shrink-0 text-white hover:text-gray-200 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      notification.remove();
    }, 4000);
    
    // Add click handler to close button
    notification.querySelector('button').addEventListener('click', () => {
      notification.remove();
    });
  };

  // ดึงข้อมูลนักเรียนจากผู้ใช้ที่ล็อกอิน
  useEffect(() => {
    const fetchStudentProfile = async () => {
      try {
        // ดึงข้อมูลจาก localStorage ที่เก็บไว้ตอน login
        const token = localStorage.getItem('access');
        const username = localStorage.getItem('username') || '';
        const firstName = localStorage.getItem('first_name') || '';
        const lastName = localStorage.getItem('last_name') || '';
        const role = localStorage.getItem('role') || '';
        const studentId = localStorage.getItem('student_id') || '';
        const rfidCode = localStorage.getItem('rfid_code') || '';
        const className = localStorage.getItem('class_name') || '';
        const room = localStorage.getItem('room') || '';

        if (!token) {
          setError("ไม่พบ Token กรุณาเข้าสู่ระบบ");
          setLoading(false);
          return;
        }

        // ถ้าเป็น student role และมีข้อมูลใน localStorage
        if (role === 'student') {
          setStudentInfo({
            id: null,
            student_id: studentId,
            first_name: firstName,
            last_name: lastName,
            grade: className,
            classroom: room,
            rfid_card_id: rfidCode,
            behavior_score: 100
          });
          setLoading(false);
          return;
        }

        // ถ้าไม่มีข้อมูลใน localStorage หรือไม่ใช่ student ให้เรียก API
        const response = await fetch(`http://127.0.0.1:8000/students/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const results = data.results || data;
        
        // หานักเรียนที่ username ตรงกับผู้ใช้ปัจจุบัน
        const currentStudent = results.find(student => 
          student.user_username === username ||
          (studentId && student.student_id === studentId)
        );

        if (currentStudent) {
          setStudentInfo({
            id: currentStudent.id,
            student_id: currentStudent.student_id,
            first_name: currentStudent.first_name,
            last_name: currentStudent.last_name,
            grade: currentStudent.grade,
            classroom: currentStudent.classroom,
            rfid_card_id: currentStudent.rfid_card_id,
            behavior_score: currentStudent.behavior_score || 100
          });
        } else {
          // ใช้ข้อมูลจาก localStorage เป็น fallback
          setStudentInfo({
            id: null,
            student_id: studentId || 'N/A',
            first_name: firstName || 'N/A',
            last_name: lastName || '',
            grade: className || 'N/A',
            classroom: room || 'N/A',
            rfid_card_id: rfidCode || 'ไม่ได้ระบุ',
            behavior_score: 100
          });
        }

      } catch (error) {
        console.error('Error fetching student profile:', error);
        
        // ใช้ข้อมูลจาก localStorage เมื่อเกิดข้อผิดพลาด
        const firstName = localStorage.getItem('first_name') || 'N/A';
        const lastName = localStorage.getItem('last_name') || '';
        const studentId = localStorage.getItem('student_id') || 'N/A';
        const className = localStorage.getItem('class_name') || 'N/A';
        const room = localStorage.getItem('room') || 'N/A';
        const rfidCode = localStorage.getItem('rfid_code') || 'ไม่ได้ระบุ';

        setStudentInfo({
          id: null,
          student_id: studentId,
          first_name: firstName,
          last_name: lastName,
          grade: className,
          classroom: room,
          rfid_card_id: rfidCode,
          behavior_score: 100
        });
        
        setError("ไม่สามารถดึงข้อมูลจาก API ได้ กำลังใช้ข้อมูลที่บันทึกไว้");
        showNotification('error', 'ไม่สามารถดึงข้อมูลจาก API ได้ กำลังใช้ข้อมูลที่บันทึกไว้');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfile();
  }, []);

  useEffect(() => {
    if (studentInfo.id || (studentInfo.student_id && studentInfo.student_id !== '')) {
      fetchAttendanceData();
    }
  }, [selectedMonth, selectedYear, studentInfo]);

  const fetchAttendanceData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        throw new Error('ไม่พบ token การเข้าสู่ระบบ');
      }

      const startDate = new Date(selectedYear, selectedMonth, 1);
      const endDate = new Date(selectedYear, selectedMonth + 1, 0);

      // สร้าง query parameters สำหรับ API
      const params = new URLSearchParams({
        date_from: startDate.toISOString().split('T')[0],
        date_to: endDate.toISOString().split('T')[0]
      });

      // ถ้ามี student_id ให้ใส่ใน params ด้วย
      if (studentInfo.student_id && studentInfo.student_id !== 'N/A') {
        params.append('student_id', studentInfo.student_id);
      }

      const url = `http://127.0.0.1:8000/attendance/?${params}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const results = data.results || data;
      
      // กรองเฉพาะข้อมูลของนักเรียนคนนี้ (ในกรณีที่ API ส่งข้อมูลทุกคนมา)
      const studentAttendance = results.filter(record => 
        record.student_id === studentInfo.student_id ||
        record.student === studentInfo.id
      );

      setAttendanceData(studentAttendance);
      calculateSummary(studentAttendance);

    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setError(`ไม่สามารถดึงข้อมูลการเข้าเรียนได้: ${error.message}`);
      showNotification('error', 'ไม่สามารถดึงข้อมูลการเข้าเรียนได้');
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (data) => {
    const summaryStats = {
      total: data.length,
      present: data.filter(item => item.status === 'present').length,
      late: data.filter(item => item.status === 'late').length,
      absent: data.filter(item => item.status === 'absent').length,
      early_leave: data.filter(item => item.status === 'early_leave').length,
    };
    setSummary(summaryStats);
  };

  const handleMonthChange = (increment) => {
    const newDate = new Date(selectedYear, selectedMonth);
    newDate.setMonth(newDate.getMonth() + increment);
    setSelectedMonth(newDate.getMonth());
    setSelectedYear(newDate.getFullYear());
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'late':
        return <AlertTriangle className="text-yellow-500" size={20} />;
      case 'absent':
        return <XCircle className="text-red-500" size={20} />;
      case 'early_leave':
        return <Briefcase className="text-blue-500" size={20} />;
      default:
        return <Info className="text-gray-500" size={20} />;
    }
  };
  
  const getStatusText = (status) => {
    switch (status) {
      case 'present':
        return 'มาเรียน';
      case 'late':
        return 'มาสาย';
      case 'absent':
        return 'ขาดเรียน';
      case 'early_leave':
        return 'ออกก่อนเวลา';
      default:
        return 'ไม่ระบุ';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'early_leave':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '-';
    
    try {
      // แปลงเวลาจาก "HH:MM:SS" format
      const [hours, minutes] = timeString.split(':');
      return `${hours}:${minutes}`;
    } catch (error) {
      return timeString;
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('th-TH', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
    } catch (error) {
      return dateString;
    }
  };

  const handleCsvExport = () => {
    if (attendanceData.length === 0) {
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
    
    const headers = ['วันที่', 'สถานะ', 'เวลาเข้า', 'เวลาออก', 'หมายเหตุ'];
    const rows = attendanceData.map(rec => [
      escapeCsvCell(rec.date ? formatDate(rec.date) : ''),
      escapeCsvCell(getStatusText(rec.status)),
      escapeCsvCell(formatTime(rec.check_in_time)),
      escapeCsvCell(formatTime(rec.check_out_time)),
      escapeCsvCell(rec.notes || '')
    ].join(','));
    
    const csvRows = [headers.join(','), ...rows];
    const csvString = csvRows.join('\n');
    
    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
    
    // Generate filename
    const filename = `attendance_${studentInfo.student_id}_${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}.csv`;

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <Calendar size={24} />
                  ประวัติการเข้าเรียนของฉัน
                </h1>
                <p className="text-orange-100 text-sm mt-1">
                  {thaiMonths[selectedMonth]} {selectedYear + 543}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-orange-100">
                  {attendanceData.length} รายการ
                </span>
                <button onClick={fetchAttendanceData} className="p-2 hover:bg-orange-600 rounded transition-colors" title="รีเฟรช">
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
          
          <div className="p-6">
            {/* Student Info Card */}
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 mb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-orange-500 text-white rounded-full p-3">
                  <User size={32} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {studentInfo.first_name} {studentInfo.last_name}
                  </h2>
                  <p className="text-gray-600">
                    รหัสนักเรียน: {studentInfo.student_id} | ชั้น: ป.{studentInfo.grade}/{studentInfo.classroom}
                  </p>
                  <p className="text-gray-600 text-sm">
                    รหัส RFID: {studentInfo.rfid_card_id || 'ไม่ได้ระบุ'}
                  </p>
                  <p className="text-sm text-orange-600 font-medium">
                    คะแนนพฤติกรรม: {studentInfo.behavior_score} คะแนน
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">ทั้งหมด</p>
                    <p className="text-2xl font-bold text-blue-800">{summary.total}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600">มาเรียน</p>
                    <p className="text-2xl font-bold text-green-800">{summary.present}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-yellow-600">มาสาย</p>
                    <p className="text-2xl font-bold text-yellow-800">{summary.late}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-red-600">ขาดเรียน</p>
                    <p className="text-2xl font-bold text-red-800">{summary.absent}</p>
                  </div>
                  <XCircle className="h-8 w-8 text-red-500" />
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">ออกก่อน</p>
                    <p className="text-2xl font-bold text-blue-800">{summary.early_leave}</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-blue-500" />
                </div>
              </div>
            </div>

            {/* Month Selector */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="flex flex-col sm:flex-row justify-between items-center">
                <div className="flex items-center space-x-2 mb-3 sm:mb-0">
                  <button 
                    onClick={() => handleMonthChange(-1)} 
                    className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-100 transition"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="text-lg font-semibold w-48 text-center">
                    {thaiMonths[selectedMonth]} {selectedYear + 543}
                  </div>
                  <button 
                    onClick={() => handleMonthChange(1)} 
                    className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-100 transition"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
                <div className="text-sm text-gray-600">
                  เปอร์เซ็นต์การมาเรียน: {summary.total > 0 ? Math.round((summary.present / summary.total) * 100) : 0}%
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Attendance Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      วันที่
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      สถานะ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      เวลาเข้า
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      เวลาออก
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      หมายเหตุ
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceData.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <AlertCircle className="h-12 w-12 text-gray-300" />
                          <div>
                            <p className="text-lg font-medium">ไม่พบข้อมูล</p>
                            <p className="text-sm">
                              ไม่มีข้อมูลการเข้าเรียนสำหรับ {thaiMonths[selectedMonth]} {selectedYear + 543}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    attendanceData
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                              {formatDate(record.date)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {getStatusIcon(record.status)}
                              <span className={`ml-2 px-2 py-1 text-xs rounded-full ${getStatusColor(record.status)}`}>
                                {getStatusText(record.status)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Clock className="h-5 w-5 text-gray-400 mr-2" />
                              {formatTime(record.check_in_time)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Clock className="h-5 w-5 text-gray-400 mr-2" />
                              {formatTime(record.check_out_time)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {record.notes || '-'}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;