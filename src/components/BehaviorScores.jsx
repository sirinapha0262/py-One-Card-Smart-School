// BehaviorScores.jsx
import React, { useState, useEffect } from 'react';
import {
  Search, Eye, User, Filter, Download, RefreshCw,
  ChevronLeft, ChevronRight, X, Users, GraduationCap,
  CheckCircle, AlertTriangle, TrendingUp, TrendingDown, Calendar,
  BarChart3, Plus, Minus
} from 'lucide-react';
import './../App.css';

const BehaviorScores = () => {
  const [students, setStudents] = useState([]);
  const [behaviorRecords, setBehaviorRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // เปลี่ยนเป็น 5 เพื่อแสดงผลหน้าละ 5 คน
  const [homeroomTeachers, setHomeroomTeachers] = useState([]);
  const [timeRange, setTimeRange] = useState('month');

  // Filter states
  const [filters, setFilters] = useState({
    grade: '',
    classroom: '',
    homeroom_teacher: '',
    behavior_type: ''
  });

  // Modal states
  const [viewModal, setViewModal] = useState({ show: false, student: null });
  const [addScoreModal, setAddScoreModal] = useState({ show: false, student: null });
  const [newScoreData, setNewScoreData] = useState({
    behavior_type: 'deduct',
    points: 1,
    reason: ''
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

  const behaviorTypeOptions = [
    { value: 'deduct', label: 'หักคะแนน' },
    { value: 'add', label: 'เพิ่มคะแนน' }
  ];

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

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

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');

      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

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

  const fetchBehaviorRecords = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) return;

      const queryParams = new URLSearchParams();
      const today = new Date();
      let dateFrom, dateTo;

      switch(timeRange) {
        case 'today':
          dateFrom = today.toISOString().split('T')[0];
          dateTo = dateFrom;
          break;
        case 'week':
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - today.getDay());
          dateFrom = weekStart.toISOString().split('T')[0];
          dateTo = today.toISOString().split('T')[0];
          break;
        case 'month':
          dateFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
          dateTo = today.toISOString().split('T')[0];
          break;
        case 'year':
          dateFrom = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
          dateTo = today.toISOString().split('T')[0];
          break;
        default:
          dateFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
          dateTo = today.toISOString().split('T')[0];
      }

      if (dateFrom) queryParams.append('date_from', dateFrom);
      if (dateTo) queryParams.append('date_to', dateTo);
      if (filters.behavior_type) queryParams.append('behavior_type', filters.behavior_type);

      const url = `http://127.0.0.1:8000/behavior/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setBehaviorRecords(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching behavior records:', error);
    }
  };

  const addBehaviorScore = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/behavior/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          student: addScoreModal.student.id,
          behavior_type: newScoreData.behavior_type,
          points: parseInt(newScoreData.points),
          reason: newScoreData.reason,
          date_recorded: new Date().toISOString().split('T')[0]
        })
      });

      if (response.ok) {
        showNotification('success', 'บันทึกคะแนนพฤติกรรมสำเร็จ');
        setAddScoreModal({ show: false, student: null });
        setNewScoreData({ behavior_type: 'deduct', points: 1, reason: '' });
        fetchStudents();
        fetchBehaviorRecords();
      } else {
        showNotification('error', 'ไม่สามารถบันทึกคะแนนพฤติกรรมได้');
      }
    } catch (error) {
      console.error('Error adding behavior score:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการบันทึกคะแนน');
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchHomeroomTeachers();
    fetchBehaviorRecords();
  }, [filters, searchTerm, timeRange]);

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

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
        a.download = `behavior_scores_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
      } else {
        exportToCSV(filteredStudents);
      }
    } catch (error) {
      console.error('Export error:', error);
      exportToCSV(filteredStudents);
    }
  };

  const exportToCSV = (data) => {
    const headers = [
      'รหัสนักเรียน', 'ชื่อ', 'นามสกุล', 'เพศ', 'ชั้นเรียน', 'ห้อง',
      'คะแนนพฤติกรรม', 'สถานะ', 'ครูประจำชั้น', 'วันที่อัปเดต'
    ];

    const csvContent = [
      '\ufeff' + headers.join(','),
      ...data.map(student => [
        student.student_id || '',
        student.first_name || '',
        student.last_name || '',
        student.gender === 'M' ? 'ชาย' : student.gender === 'F' ? 'หญิง' : '',
        student.grade ? `ป.${student.grade}` : '',
        student.classroom || '',
        student.behavior_score || '100',
        student.is_active ? 'ใช้งาน' : 'ไม่ใช้งาน',
        getTeacherName(student.homeroom_teacher),
        student.updated_at ? new Date(student.updated_at).toLocaleDateString('th-TH') : ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `behavior_scores_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      grade: '',
      classroom: '',
      homeroom_teacher: '',
      behavior_type: ''
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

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

  const getUniqueClassrooms = () => {
    const classrooms = [...new Set(students.map(student => student.classroom).filter(Boolean))];
    return classrooms.sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  };

  const calculateStats = () => {
    const totalStudents = filteredStudents.length;
    const avgScore = totalStudents > 0
      ? filteredStudents.reduce((sum, student) => sum + (student.behavior_score || 100), 0) / totalStudents
      : 0;

    const maxScore = Math.max(...filteredStudents.map(student => student.behavior_score || 100));
    const minScore = Math.min(...filteredStudents.map(student => student.behavior_score || 100));

    const goodStudents = filteredStudents.filter(student => (student.behavior_score || 100) >= 80).length;
    const fairStudents = filteredStudents.filter(student => (student.behavior_score || 100) >= 60 && (student.behavior_score || 100) < 80).length;
    const poorStudents = filteredStudents.filter(student => (student.behavior_score || 100) < 60).length;

    return {
      totalStudents,
      avgScore: avgScore.toFixed(1),
      maxScore: totalStudents > 0 ? maxScore : 0,
      minScore: totalStudents > 0 ? minScore : 0,
      goodStudents,
      fairStudents,
      poorStudents,
      goodPercentage: totalStudents > 0 ? ((goodStudents / totalStudents) * 100).toFixed(1) : 0,
      fairPercentage: totalStudents > 0 ? ((fairStudents / totalStudents) * 100).toFixed(1) : 0,
      poorPercentage: totalStudents > 0 ? ((poorStudents / totalStudents) * 100).toFixed(1) : 0
    };
  };

  const stats = calculateStats();

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentStudents = filteredStudents.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  const openViewModal = (student) => {
    setViewModal({ show: true, student });
  };

  const closeViewModal = () => {
    setViewModal({ show: false, student: null });
  };

  const openAddScoreModal = (student) => {
    setAddScoreModal({ show: true, student });
  };

  const closeAddScoreModal = () => {
    setAddScoreModal({ show: false, student: null });
    setNewScoreData({ behavior_type: 'deduct', points: 1, reason: '' });
  };

  const handleScoreChange = (e) => {
    const { name, value } = e.target;
    setNewScoreData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getGradeLabel = (grade) => {
    const gradeOption = gradeOptions.find(option => option.value === grade);
    return gradeOption ? gradeOption.label : grade;
  };

  const getGenderLabel = (gender) => {
    const genderOption = genderOptions.find(option => option.value === gender);
    return genderOption ? genderOption.label : gender;
  };

  const getTeacherName = (teacherId) => {
    const teacher = homeroomTeachers.find(t => t.id == teacherId);
    return teacher ? `${teacher.first_name} ${teacher.last_name}` : 'ไม่ระบุ';
  };

  const getBehaviorTypeLabel = (type) => {
    const behaviorOption = behaviorTypeOptions.find(option => option.value === type);
    return behaviorOption ? option.label : type;
  };

  const handlePageClick = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Smooth scroll to top
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Statistics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">คะแนนเฉลี่ย</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.avgScore}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <BarChart3 className="h-7 w-7 text-orange-600" />
              </div>
            </div>
            <div className="mt-4 flex justify-between text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <TrendingUp size={16} className="text-green-500" />
                <span>สูงสุด: {stats.maxScore}</span>
              </div>
              <div className="flex items-center gap-1">
                <TrendingDown size={16} className="text-red-500" />
                <span>ต่ำสุด: {stats.minScore}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">นักเรียนทั้งหมด</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalStudents}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Users className="h-7 w-7 text-orange-600" />
              </div>
            </div>
            <div className="mt-4 text-sm font-medium">
              <div className="w-full h-2 bg-gray-200 rounded-full">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${stats.goodPercentage}%` }}></div>
              </div>
              <div className="flex justify-between mt-2 text-gray-500">
                <span>ดี: {stats.goodStudents} ({stats.goodPercentage}%)</span>
                <span>ปานกลาง: {stats.fairStudents} ({stats.fairPercentage}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full mt-1">
                 <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${stats.fairPercentage}%` }}></div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">คะแนนเพิ่มขึ้น (เดือนนี้)</p>
                <p className="text-3xl font-bold text-green-600 mt-1">+{behaviorRecords.filter(rec => rec.behavior_type === 'add').reduce((sum, rec) => sum + rec.points, 0)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingUp className="h-7 w-7 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500">เหตุผลบวก: {behaviorRecords.filter(rec => rec.behavior_type === 'add').length} รายการ</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">คะแนนลดลง (เดือนนี้)</p>
                <p className="text-3xl font-bold text-red-600 mt-1">-{behaviorRecords.filter(rec => rec.behavior_type === 'deduct').reduce((sum, rec) => sum + rec.points, 0)}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <TrendingDown className="h-7 w-7 text-red-600" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500">เหตุผลหัก: {behaviorRecords.filter(rec => rec.behavior_type === 'deduct').length} รายการ</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white py-4 px-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp size={24} />
              จัดการคะแนนพฤติกรรม
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-orange-200 text-sm">
                ทั้งหมด {filteredStudents.length} คน
              </span>
              <button
                onClick={() => {
                  fetchStudents();
                  fetchBehaviorRecords();
                }}
                className="p-2 hover:bg-orange-600 rounded-full transition-colors"
                title="รีเฟรชข้อมูล"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Time Range Selector & Actions */}
            <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-sm font-medium text-gray-700 self-center hidden md:block">แสดงข้อมูล:</span>
                {['today', 'week', 'month', 'year'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      timeRange === range
                        ? 'bg-orange-600 text-white shadow'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {range === 'today' && 'วันนี้'}
                    {range === 'week' && 'สัปดาห์นี้'}
                    {range === 'month' && 'เดือนนี้'}
                    {range === 'year' && 'ปีนี้'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                 <button
                   onClick={handleExportCSV}
                   className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors"
                 >
                   <Download size={16} />
                   ส่งออก CSV
                 </button>
                 <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 flex items-center gap-2 transition-colors"
                  >
                    <Filter size={16} />
                    ล้างตัวกรอง
                  </button>
              </div>
            </div>

            {/* Search and Filters Section */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative col-span-1 md:col-span-2 lg:col-span-4">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาด้วยชื่อ นามสกุล รหัสนักเรียน..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <select
                  value={filters.grade}
                  onChange={(e) => handleFilterChange('grade', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">ทุกชั้นเรียน</option>
                  {gradeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      ป.{option.value}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filters.classroom}
                  onChange={(e) => handleFilterChange('classroom', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">ทุกห้อง</option>
                  {getUniqueClassrooms().map(classroom => (
                    <option key={classroom} value={classroom}>
                      ห้อง {classroom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filters.homeroom_teacher}
                  onChange={(e) => handleFilterChange('homeroom_teacher', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">ครูประจำชั้น (ทั้งหมด)</option>
                  {homeroomTeachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.first_name} {teacher.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filters.behavior_type}
                  onChange={(e) => handleFilterChange('behavior_type', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">ประเภทคะแนน (ทั้งหมด)</option>
                  {behaviorTypeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                <span className="mt-4 text-gray-500">กำลังโหลดข้อมูล...</span>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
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
                          คะแนนพฤติกรรม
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
                      {currentStudents.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                            {searchTerm || Object.values(filters).some(f => f) ? 'ไม่พบนักเรียนที่ตรงกับเงื่อนไข' : 'ไม่มีข้อมูลนักเรียน'}
                          </td>
                        </tr>
                      ) : (
                        currentStudents.map((student) => (
                          <tr key={student.id} className="hover:bg-gray-50 transition-colors">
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
                                  <div className="text-xs text-gray-500">
                                    รหัสนักเรียน: {student.student_id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ป.{student.grade}/{student.classroom}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                                (student.behavior_score || 100) >= 80
                                  ? 'bg-green-100 text-green-800'
                                  : (student.behavior_score || 100) >= 60
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                              }`}>
                                {(student.behavior_score || 100) >= 80 ? (
                                  <TrendingUp size={12} />
                                ) : (student.behavior_score || 100) >= 60 ? (
                                  <Minus size={12} />
                                ) : (
                                  <TrendingDown size={12} />
                                )}
                                {student.behavior_score || 100} คะแนน
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                student.is_active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {student.is_active ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center">
                                <button
                                  onClick={() => openViewModal(student)}
                                  className="text-orange-600 hover:text-orange-900 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-orange-50 transition-colors"
                                  title="ดูรายละเอียด"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => openAddScoreModal(student)}
                                  className="text-orange-600 hover:text-orange-900 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-orange-50 transition-colors"
                                  title="เพิ่ม/ลดคะแนน"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {filteredStudents.length > itemsPerPage && (
                  <div className="flex items-center justify-between mt-6">
                    <div className="text-sm text-gray-700">
                      แสดง {startIndex + 1} ถึง {Math.min(endIndex, filteredStudents.length)} จาก {filteredStudents.length} รายการ
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handlePageClick(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`px-3 py-1 rounded-lg flex items-center gap-1 ${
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
                            onClick={() => handlePageClick(page)}
                            className={`px-3 py-1 rounded-lg ${
                              currentPage === page
                                ? 'bg-orange-600 text-white shadow'
                                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => handlePageClick(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1 rounded-lg flex items-center gap-1 ${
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

      {/* View Student Modal */}
      {viewModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">รายละเอียดนักเรียน</h3>
              <button onClick={closeViewModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              {viewModal.student && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-6">
                    <div className="flex-shrink-0">
                      {viewModal.student.face_image ? (
                        <img
                          src={viewModal.student.face_image}
                          alt="รูปนักเรียน"
                          className="h-24 w-24 rounded-full object-cover shadow-md"
                        />
                      ) : (
                        <div className="h-24 w-24 rounded-full bg-orange-100 flex items-center justify-center">
                          <User className="h-12 w-12 text-orange-600" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {viewModal.student.first_name} {viewModal.student.last_name}
                      </h2>
                      <p className="text-gray-500 mt-1">รหัสนักเรียน: {viewModal.student.student_id}</p>
                      <div className="mt-3 flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <GraduationCap size={16} className="text-gray-400" />
                          <span>ป.{viewModal.student.grade}/{viewModal.student.classroom}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User size={16} className="text-gray-400" />
                          <span>{getGenderLabel(viewModal.student.gender)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-700 mb-2">ข้อมูลพื้นฐาน</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">ชื่อผู้ใช้:</span>
                          <span className="text-gray-900 font-medium">{viewModal.student.user_username || viewModal.student.username || 'ไม่มี'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">อีเมล:</span>
                          <span className="text-gray-900 font-medium">{viewModal.student.user_email || viewModal.student.email || 'ไม่มี'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">ครูประจำชั้น:</span>
                          <span className="text-gray-900 font-medium">{getTeacherName(viewModal.student.homeroom_teacher)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-700 mb-2">คะแนนพฤติกรรม</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500">คะแนนปัจจุบัน:</span>
                          <span className={`font-bold text-lg ${
                            (viewModal.student.behavior_score || 100) >= 80
                              ? 'text-green-600'
                              : (viewModal.student.behavior_score || 100) >= 60
                                ? 'text-yellow-600'
                                : 'text-red-600'
                          }`}>
                            {viewModal.student.behavior_score || 100} คะแนน
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">สถานะ:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            viewModal.student.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {viewModal.student.is_active ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3">ประวัติคะแนนพฤติกรรม (ล่าสุด)</h4>
                    <div className="bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto">
                      {behaviorRecords.filter(record => record.student === viewModal.student.id).length > 0 ? (
                        <div className="space-y-3">
                          {behaviorRecords
                            .filter(record => record.student === viewModal.student.id)
                            .sort((a, b) => new Date(b.date_recorded) - new Date(a.date_recorded))
                            .slice(0, 5)
                            .map((record, index) => (
                              <div key={index} className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                <div>
                                  <div className="font-medium text-gray-800">{record.reason}</div>
                                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                    <Calendar size={12} />
                                    <span>{new Date(record.date_recorded).toLocaleDateString('th-TH')}</span>
                                  </div>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  record.behavior_type === 'add'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {record.behavior_type === 'add' ? '+' : '-'}{record.points} คะแนน
                                </div>
                              </div>
                            ))
                          }
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">ไม่มีประวัติคะแนนพฤติกรรม</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                    closeViewModal();
                    openAddScoreModal(viewModal.student);
                }}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                เพิ่ม/ลดคะแนน
              </button>
              <button
                onClick={closeViewModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Score Modal */}
      {addScoreModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">เพิ่ม/ลดคะแนนพฤติกรรม</h3>
              <button onClick={closeAddScoreModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              {addScoreModal.student && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0">
                      {addScoreModal.student.face_image ? (
                        <img
                          src={addScoreModal.student.face_image}
                          alt="รูปนักเรียน"
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                          <User className="h-6 w-6 text-orange-600" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">
                        {addScoreModal.student.first_name} {addScoreModal.student.last_name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        ป.{addScoreModal.student.grade}/{addScoreModal.student.classroom}
                      </p>
                    </div>
                    <div className="ml-auto text-sm text-gray-700">
                        คะแนนปัจจุบัน: <span className="font-bold text-lg">{addScoreModal.student.behavior_score || 100}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ประเภท</label>
                      <div className="flex space-x-4">
                        {behaviorTypeOptions.map(option => (
                          <label key={option.value} className="flex items-center">
                            <input
                              type="radio"
                              name="behavior_type"
                              value={option.value}
                              checked={newScoreData.behavior_type === option.value}
                              onChange={handleScoreChange}
                              className="mr-2 text-orange-600 focus:ring-orange-500"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">จำนวนคะแนน</label>
                      <input
                        type="number"
                        name="points"
                        min="1"
                        max={newScoreData.behavior_type === 'deduct' ? (addScoreModal.student.behavior_score || 100) : 100}
                        value={newScoreData.points}
                        onChange={handleScoreChange}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">เหตุผล</label>
                      <textarea
                        name="reason"
                        value={newScoreData.reason}
                        onChange={handleScoreChange}
                        rows={3}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="ระบุเหตุผลในการเพิ่ม/ลดคะแนน"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={addBehaviorScore}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium"
              >
                บันทึก
              </button>
              <button
                onClick={closeAddScoreModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-xl z-50 transition-opacity duration-300 ${
          notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        } text-white`}>
          <div className="flex items-center">
            {notification.type === 'success' ? (
              <CheckCircle className="h-5 w-5 mr-2" />
            ) : (
              <AlertTriangle className="h-5 w-5 mr-2" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BehaviorScores;