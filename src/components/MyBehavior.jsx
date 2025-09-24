import React, { useState, useEffect } from 'react';
import { 
  Trophy, Star, AlertTriangle, TrendingDown, TrendingUp, Calendar,
  Plus, Minus, FileText, Award, Target, Clock, User, RefreshCw,
  CheckCircle, XCircle, AlertCircle, Info, Download, Filter
} from 'lucide-react';

const MyBehavior = () => {
  const [behaviorRecords, setBehaviorRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [studentInfo, setStudentInfo] = useState({
    id: null,
    student_id: '',
    first_name: '',
    last_name: '',
    grade: '',
    classroom: '',
    behavior_score: 100
  });
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, deduct, add
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [newRecord, setNewRecord] = useState({
    behavior_type: 'add',
    points: '',
    reason: ''
  });

  const thaiMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const years = [];
  const currentYear = new Date().getFullYear();
  for (let year = currentYear - 5; year <= currentYear + 1; year++) {
    years.push(year);
  }

  // Function to show notification
  const showNotification = (type, message) => {
    const notification = document.createElement('div');
    notification.className = `fixed bottom-6 right-6 z-50 p-4 rounded-lg shadow-lg max-w-sm min-w-80 transform transition-all duration-300 ease-in-out ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    
    notification.innerHTML = `
      <div class="flex items-center gap-3">
        ${type === 'success' ? 
          '<svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>' : 
          '<svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>'
        }
        <p class="text-sm font-medium flex-1">${message}</p>
        <button class="flex-shrink-0 text-white hover:text-gray-200 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 4000);
    
    notification.querySelector('button').addEventListener('click', () => {
      notification.remove();
    });
  };

  // ดึงข้อมูลนักเรียนจากผู้ใช้ที่ล็อกอิน
  useEffect(() => {
    const fetchStudentProfile = async () => {
      try {
        const token = localStorage.getItem('access');
        const username = localStorage.getItem('username') || '';
        const firstName = localStorage.getItem('first_name') || '';
        const lastName = localStorage.getItem('last_name') || '';
        const role = localStorage.getItem('role') || '';
        const studentId = localStorage.getItem('student_id') || '';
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
            behavior_score: 100
          });
          setLoading(false);
          return;
        }

        // เรียก API เพื่อดึงข้อมูลนักเรียน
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
            behavior_score: currentStudent.behavior_score || 100
          });
        } else {
          setStudentInfo({
            id: null,
            student_id: studentId || 'N/A',
            first_name: firstName || 'N/A',
            last_name: lastName || '',
            grade: className || 'N/A',
            classroom: room || 'N/A',
            behavior_score: 100
          });
        }

      } catch (error) {
        console.error('Error fetching student profile:', error);
        
        const firstName = localStorage.getItem('first_name') || 'N/A';
        const lastName = localStorage.getItem('last_name') || '';
        const studentId = localStorage.getItem('student_id') || 'N/A';
        const className = localStorage.getItem('class_name') || 'N/A';
        const room = localStorage.getItem('room') || 'N/A';

        setStudentInfo({
          id: null,
          student_id: studentId,
          first_name: firstName,
          last_name: lastName,
          grade: className,
          classroom: room,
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

  // ดึงข้อมูลบันทึกพฤติกรรม
  useEffect(() => {
    if (studentInfo.id || (studentInfo.student_id && studentInfo.student_id !== 'N/A')) {
      fetchBehaviorRecords();
    }
  }, [selectedMonth, selectedYear, selectedFilter, studentInfo]);

  const fetchBehaviorRecords = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        throw new Error('ไม่พบ token การเข้าสู่ระบบ');
      }

      const params = new URLSearchParams();
      
      // ถ้ามี student_id ให้ใส่ใน params ด้วย
      if (studentInfo.student_id && studentInfo.student_id !== 'N/A') {
        params.append('student_id', studentInfo.student_id);
      }

      if (selectedFilter !== 'all') {
        params.append('behavior_type', selectedFilter);
      }

      // เพิ่มการกรองตามเดือนและปี
      params.append('month', selectedMonth + 1);
      params.append('year', selectedYear);

      const url = `http://127.0.0.1:8000/behavior/?${params}`;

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
      
      // กรองเฉพาะข้อมูลของนักเรียนคนนี้และกรองตามเดือน/ปี
      const studentBehaviorRecords = results.filter(record => {
        const recordDate = new Date(record.date_recorded);
        const recordMonth = recordDate.getMonth();
        const recordYear = recordDate.getFullYear();
        
        return (record.student_id === studentInfo.student_id ||
                record.student === studentInfo.id) &&
               recordMonth === selectedMonth &&
               recordYear === selectedYear;
      });

      setBehaviorRecords(studentBehaviorRecords);

    } catch (error) {
      console.error('Error fetching behavior records:', error);
      setError(`ไม่สามารถดึงข้อมูลบันทึกพฤติกรรมได้: ${error.message}`);
      showNotification('error', 'ไม่สามารถดึงข้อมูลบันทึกพฤติกรรมได้');
      setBehaviorRecords([]);
    }
  };

  const handleAddBehaviorRecord = async () => {
    if (!newRecord.points || !newRecord.reason.trim()) {
      showNotification('error', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const token = localStorage.getItem('access');
      const response = await fetch('http://127.0.0.1:8000/behavior/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student: studentInfo.id,
          behavior_type: newRecord.behavior_type,
          points: parseInt(newRecord.points),
          reason: newRecord.reason,
        }),
      });

      if (!response.ok) {
        throw new Error('ไม่สามารถบันทึกข้อมูลได้');
      }

      showNotification('success', 'บันทึกข้อมูลพฤติกรรมเรียบร้อย');
      setShowAddRecord(false);
      setNewRecord({
        behavior_type: 'add',
        points: '',
        reason: ''
      });
      
      // รีเฟรชข้อมูล
      fetchBehaviorRecords();
      
    } catch (error) {
      console.error('Error adding behavior record:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  const getBehaviorIcon = (type) => {
    switch (type) {
      case 'add':
        return <Plus className="text-green-500" size={20} />;
      case 'deduct':
        return <Minus className="text-red-500" size={20} />;
      default:
        return <Info className="text-gray-500" size={20} />;
    }
  };

  const getBehaviorText = (type) => {
    switch (type) {
      case 'add':
        return 'เพิ่มคะแนน';
      case 'deduct':
        return 'หักคะแนน';
      default:
        return 'ไม่ระบุ';
    }
  };

  const getBehaviorColor = (type) => {
    switch (type) {
      case 'add':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'deduct':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return <Trophy className="text-green-500" size={32} />;
    if (score >= 60) return <Star className="text-yellow-500" size={32} />;
    return <AlertTriangle className="text-red-500" size={32} />;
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
    if (behaviorRecords.length === 0) {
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
    
    const headers = ['วันที่บันทึก', 'ประเภท', 'คะแนน', 'เหตุผล'];
    const rows = behaviorRecords.map(record => [
      escapeCsvCell(formatDate(record.date_recorded)),
      escapeCsvCell(getBehaviorText(record.behavior_type)),
      escapeCsvCell(record.behavior_type === 'add' ? `+${record.points}` : `-${record.points}`),
      escapeCsvCell(record.reason)
    ].join(','));
    
    const csvRows = [headers.join(','), ...rows];
    const csvString = csvRows.join('\n');
    
    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
    
    const filename = `behavior_${studentInfo.student_id}_${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}.csv`;

    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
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
                  <Trophy size={24} />
                  คะแนนพฤติกรรมของฉัน
                </h1>
                <p className="text-orange-100 text-sm mt-1">
                  ติดตามและดูประวัติคะแนนพฤติกรรมของคุณ
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-orange-100">
                  {behaviorRecords.length} รายการ
                </span>
                <button onClick={fetchBehaviorRecords} className="p-2 hover:bg-orange-600 rounded transition-colors" title="รีเฟรช">
                  <RefreshCw size={16} />
                </button>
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
              <div className="flex items-center justify-between">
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
                  </div>
                </div>
                
                {/* Score Display */}
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    {getScoreIcon(studentInfo.behavior_score)}
                  </div>
                  <p className={`text-3xl font-bold ${getScoreColor(studentInfo.behavior_score)}`}>
                    {studentInfo.behavior_score}
                  </p>
                  <p className="text-sm text-gray-600">คะแนนพฤติกรรม</p>
                </div>
              </div>
            </div>

            {/* Enhanced Filters Section */}
            <div className="bg-gray-50 p-6 rounded-lg mb-6 border border-gray-200">
              <div className="flex flex-col space-y-4">
                {/* Filter Header */}
                <div className="flex items-center gap-2">
                  <Filter size={20} className="text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-800">ตัวกรองข้อมูล</h3>
                </div>
                
                {/* Filter Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Month Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar size={16} className="inline mr-1" />
                      เดือน
                    </label>
                    <select 
                      value={selectedMonth} 
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
                    >
                      {thaiMonths.map((month, index) => (
                        <option key={index} value={index}>{month}</option>
                      ))}
                    </select>
                  </div>

                  {/* Year Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar size={16} className="inline mr-1" />
                      ปี
                    </label>
                    <select 
                      value={selectedYear} 
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
                    >
                      {years.map(year => (
                        <option key={year} value={year}>{year + 543}</option>
                      ))}
                    </select>
                  </div>

                  {/* Behavior Type Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Filter size={16} className="inline mr-1" />
                      ประเภทพฤติกรรม
                    </label>
                    <select 
                      value={selectedFilter} 
                      onChange={(e) => setSelectedFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
                    >
                      <option value="all">ทั้งหมด</option>
                      <option value="add">เพิ่มคะแนน</option>
                      <option value="deduct">หักคะแนน</option>
                    </select>
                  </div>
                </div>

                {/* Current Filter Summary */}
                <div className="flex items-center gap-4 pt-2 border-t border-gray-200">
                  <span className="text-sm text-gray-600">กำลังแสดงข้อมูล:</span>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                      {thaiMonths[selectedMonth]} {selectedYear + 543}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedFilter === 'all' ? 'bg-gray-100 text-gray-800' :
                      selectedFilter === 'add' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedFilter === 'all' ? 'ทั้งหมด' : getBehaviorText(selectedFilter)}
                    </span>
                  </div>
                </div>

                {/* Add Record Button for Teachers/Admin */}
                {localStorage.getItem('role') !== 'student' && (
                  <div className="flex justify-end pt-2 border-t border-gray-200">
                    <button
                      onClick={() => setShowAddRecord(true)}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2 transition-colors"
                    >
                      <Plus size={16} />
                      เพิ่มบันทึกพฤติกรรม
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Add Record Modal */}
            {showAddRecord && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-4">เพิ่มบันทึกพฤติกรรม</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ประเภท</label>
                      <select
                        value={newRecord.behavior_type}
                        onChange={(e) => setNewRecord({...newRecord, behavior_type: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="add">เพิ่มคะแนน</option>
                        <option value="deduct">หักคะแนน</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">คะแนน</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={newRecord.points}
                        onChange={(e) => setNewRecord({...newRecord, points: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                        placeholder="กรอกจำนวนคะแนน"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">เหตุผล</label>
                      <textarea
                        value={newRecord.reason}
                        onChange={(e) => setNewRecord({...newRecord, reason: e.target.value})}
                        rows="3"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                        placeholder="กรอกเหตุผลของการเพิ่ม/หักคะแนน"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      onClick={() => setShowAddRecord(false)}
                      className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                    >
                      ยกเลิก
                    </button>
                    <button
                      onClick={handleAddBehaviorRecord}
                      className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                    >
                      บันทึก
                    </button>
                  </div>
                </div>
              </div>
            )}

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

            {/* Behavior Records Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  บันทึกพฤติกรรม - {thaiMonths[selectedMonth]} {selectedYear + 543}
                </h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        วันที่บันทึก
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ประเภท
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        คะแนน
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        เหตุผล
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {behaviorRecords.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-3">
                            <FileText className="h-16 w-16 text-gray-300" />
                            <div>
                              <p className="text-xl font-medium text-gray-400">ไม่พบข้อมูล</p>
                              <p className="text-sm text-gray-400 mt-1">
                                ไม่มีบันทึกพฤติกรรมในเดือน {thaiMonths[selectedMonth]} {selectedYear + 543}
                              </p>
                              {selectedFilter !== 'all' && (
                                <p className="text-xs text-gray-400 mt-1">
                                  สำหรับประเภท "{getBehaviorText(selectedFilter)}"
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      behaviorRecords
                        .sort((a, b) => new Date(b.date_recorded) - new Date(a.date_recorded))
                        .map((record) => (
                          <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                <span className="text-sm text-gray-900">
                                  {formatDate(record.date_recorded)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getBehaviorIcon(record.behavior_type)}
                                <span className={`ml-2 px-3 py-1 text-xs font-medium rounded-full ${getBehaviorColor(record.behavior_type)}`}>
                                  {getBehaviorText(record.behavior_type)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`font-bold text-lg ${record.behavior_type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                                {record.behavior_type === 'add' ? '+' : '-'}{record.points}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600 max-w-xs">
                                {record.reason}
                              </div>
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
    </div>
  );
};

export default MyBehavior;