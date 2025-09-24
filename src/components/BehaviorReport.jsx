// BehaviorReport.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, TrendingDown, Users, GraduationCap,
  Filter, Calendar, PieChart, Activity, AlertCircle, RefreshCw,
  ChevronDown, X, Search, Download, MoreHorizontal
} from 'lucide-react';

const BehaviorReport = () => {
  const [behaviorRecords, setBehaviorRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [timeRange, setTimeRange] = useState('month');
  const [filters, setFilters] = useState({
    grade: '',
    classroom: ''
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, [timeRange, filters]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        setError("กรุณาเข้าสู่ระบบ");
        return;
      }

      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch students
      const studentResponse = await fetch('http://127.0.0.1:8000/students/', { headers });
      if (!studentResponse.ok) throw new Error('ไม่สามารถโหลดข้อมูลนักเรียนได้');
      const studentData = await studentResponse.json();
      setStudents(Array.isArray(studentData) ? studentData : []);
      
      // Fetch behavior records based on time range
      const queryParams = new URLSearchParams();
      const today = new Date();
      let dateFrom, dateTo = today.toISOString().split('T')[0];

      switch(timeRange) {
        case 'today':
          dateFrom = dateTo;
          break;
        case 'week':
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - today.getDay());
          dateFrom = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          dateFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
          break;
        case 'year':
          dateFrom = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
          break;
        default:
          dateFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
      }
      
      queryParams.append('date_from', dateFrom);
      queryParams.append('date_to', dateTo);

      const behaviorResponse = await fetch(`http://127.0.0.1:8000/behavior/?${queryParams}`, { headers });
      if (!behaviorResponse.ok) throw new Error('ไม่สามารถโหลดข้อมูลคะแนนพฤติกรรมได้');
      const behaviorData = await behaviorResponse.json();
      setBehaviorRecords(Array.isArray(behaviorData) ? behaviorData : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };
  
  const getFilteredStudents = () => {
    return students.filter(student => {
      const gradeMatch = !filters.grade || student.grade === filters.grade;
      const classroomMatch = !filters.classroom || student.classroom === filters.classroom;
      return gradeMatch && classroomMatch;
    });
  };

  const filteredStudents = getFilteredStudents();

  const calculateStats = () => {
    const studentCount = filteredStudents.length;
    if (studentCount === 0) {
      return {
        avgScore: 0,
        goodStudents: 0,
        fairStudents: 0,
        poorStudents: 0,
        addedPoints: 0,
        deductedPoints: 0,
        addedRecords: 0,
        deductedRecords: 0
      };
    }

    const totalScore = filteredStudents.reduce((sum, s) => sum + (s.behavior_score || 100), 0);
    const avgScore = totalScore / studentCount;
    
    const goodStudents = filteredStudents.filter(s => (s.behavior_score || 100) >= 80).length;
    const fairStudents = filteredStudents.filter(s => (s.behavior_score || 100) >= 60 && (s.behavior_score || 100) < 80).length;
    const poorStudents = studentCount - goodStudents - fairStudents;

    const relevantRecords = behaviorRecords.filter(r => filteredStudents.some(s => s.id === r.student));

    const addedPoints = relevantRecords.filter(r => r.behavior_type === 'add').reduce((sum, r) => sum + r.points, 0);
    const deductedPoints = relevantRecords.filter(r => r.behavior_type === 'deduct').reduce((sum, r) => sum + r.points, 0);

    return {
      avgScore: avgScore.toFixed(1),
      goodStudents,
      fairStudents,
      poorStudents,
      addedPoints,
      deductedPoints,
      addedRecords: relevantRecords.filter(r => r.behavior_type === 'add').length,
      deductedRecords: relevantRecords.filter(r => r.behavior_type === 'deduct').length
    };
  };

  const stats = calculateStats();
  
  const getGradeLevelStats = () => {
    const grades = [1, 2, 3, 4, 5, 6];
    return grades.map(grade => {
      const gradeStudents = filteredStudents.filter(s => s.grade == grade);
      const studentCount = gradeStudents.length;
      if (studentCount === 0) return { grade, avgScore: 0, count: 0 };
      
      const totalScore = gradeStudents.reduce((sum, s) => sum + (s.behavior_score || 100), 0);
      return {
        grade: `ป.${grade}`,
        avgScore: (totalScore / studentCount).toFixed(1),
        count: studentCount
      };
    });
  };
  
  const gradeLevelStats = getGradeLevelStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600 mx-auto"></div>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 mt-5">
              <GraduationCap className="h-6 w-6 text-orange-500 animate-pulse" />
            </div>
          </div>
          <p className="mt-6 text-gray-700 font-medium">กำลังโหลดข้อมูล...</p>
          <p className="text-sm text-gray-500 mt-2">กรุณารอสักครู่</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center max-w-md p-6 bg-white rounded-xl shadow-lg">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">เกิดข้อผิดพลาด</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={fetchData}
            className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg"
          >
            ลองอีกครั้ง
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-5 px-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <h1 className="text-2xl font-bold flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <BarChart3 size={28} />
                </div>
                <span>รายงานภาพรวมคะแนนพฤติกรรม</span>
              </h1>
              <div className="flex items-center gap-3 mt-4 md:mt-0">
                <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all backdrop-blur-sm">
                  <Download size={18} />
                  <span>ส่งออก</span>
                </button>
                <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all backdrop-blur-sm">
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Filters */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4 border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-col w-full md:w-auto">
                <span className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-2">
                  <Calendar size={16} />
                  <span>ช่วงเวลา:</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'today', label: 'วันนี้' },
                    { key: 'week', label: 'สัปดาห์นี้' },
                    { key: 'month', label: 'เดือนนี้' },
                    { key: 'year', label: 'ปีนี้' }
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setTimeRange(key)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        timeRange === key 
                          ? 'bg-orange-600 text-white shadow-md' 
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="w-full md:w-auto">
                <button 
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all w-full md:w-auto"
                >
                  <Filter size={16} />
                  <span>ตัวกรอง</span>
                  <ChevronDown size={16} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isFilterOpen && (
                  <div className="mt-3 p-4 bg-white border border-gray-200 rounded-xl shadow-lg animate-fadeIn">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">ระดับชั้น</label>
                        <select
                          value={filters.grade}
                          onChange={(e) => handleFilterChange('grade', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          <option value="">ทุกชั้นเรียน</option>
                          {[1, 2, 3, 4, 5, 6].map(g => <option key={g} value={g}>ป.{g}</option>)}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">ห้อง</label>
                        <input
                          type="text"
                          value={filters.classroom}
                          onChange={(e) => handleFilterChange('classroom', e.target.value)}
                          placeholder="กรอกหมายเลขห้อง"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-4">
                      <button 
                        onClick={() => setIsFilterOpen(false)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mr-2"
                      >
                        ปิด
                      </button>
                      <button 
                        onClick={fetchData}
                        className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        <RefreshCw size={16} />
                        <span>อัพเดตข้อมูล</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={<BarChart3 />}
                title="คะแนนเฉลี่ย"
                value={stats.avgScore}
                color="blue"
                trend={{ value: 2.5, isPositive: true }}
              />
              <StatCard
                icon={<Users />}
                title="นักเรียนทั้งหมด"
                value={filteredStudents.length}
                color="orange"
                subtitle="(ที่กรอง)"
              />
              <StatCard
                icon={<TrendingUp />}
                title="คะแนนที่เพิ่ม"
                value={`+${stats.addedPoints}`}
                color="green"
                subtitle={`${stats.addedRecords} รายการ`}
                trend={{ value: 15, isPositive: true }}
              />
              <StatCard
                icon={<TrendingDown />}
                title="คะแนนที่ถูกหัก"
                value={`-${stats.deductedPoints}`}
                color="red"
                subtitle={`${stats.deductedRecords} รายการ`}
                trend={{ value: 8, isPositive: false }}
              />
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Bar Chart */}
              <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">คะแนนพฤติกรรมเฉลี่ยตามระดับชั้น</h3>
                  <div className="text-sm text-gray-500">คะแนนสูงสุด: 100</div>
                </div>
                <div className="h-72 flex items-end justify-around space-x-1">
                  {gradeLevelStats.map((item, index) => (
                    <div key={item.grade} className="flex flex-col items-center flex-1 h-full group relative">
                      <div className="text-xs text-gray-500 mb-2 transition-opacity group-hover:opacity-0">
                        {item.count} คน
                      </div>
                      <div 
                        className="w-4/5 bg-gradient-to-t from-orange-400 to-orange-500 rounded-t-xl transition-all duration-300 relative group-hover:from-orange-400 group-hover:to-orange-600 group-hover:w-5/6"
                        style={{ height: `${item.avgScore > 0 ? item.avgScore : 5}%`, minHeight: '10px' }}
                        title={`เฉลี่ย ${item.avgScore} คะแนน`}
                      >
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-bold text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.avgScore}
                        </div>
                      </div>
                      <div className="text-xs font-medium text-gray-700 mt-2">{item.grade}</div>
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        {item.avgScore} คะแนน
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Pie Chart */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                 <div className="flex justify-between items-center mb-6">
                   <h3 className="text-lg font-semibold text-gray-800">สัดส่วนนักเรียนตามช่วงคะแนน</h3>
                 </div>
                 <div className="relative h-72 flex items-center justify-center">
                    <div className="relative w-48 h-48">
                      <svg width="100%" height="100%" viewBox="0 0 200 200" className="animate-pie">
                        <circle
                          cx="100"
                          cy="100"
                          r="80"
                          fill="transparent"
                          stroke="#10B981"
                          strokeWidth="40"
                          strokeDasharray={`${(stats.goodStudents / filteredStudents.length) * 251.2} 251.2`}
                          transform="rotate(-90 100 100)"
                          className="transition-all duration-500"
                        />
                        <circle
                          cx="100"
                          cy="100"
                          r="80"
                          fill="transparent"
                          stroke="#F59E0B"
                          strokeWidth="40"
                          strokeDasharray={`${(stats.fairStudents / filteredStudents.length) * 251.2} 251.2`}
                          strokeDashoffset={`-${(stats.goodStudents / filteredStudents.length) * 251.2}`}
                          transform="rotate(-90 100 100)"
                          className="transition-all duration-500"
                        />
                        <circle
                          cx="100"
                          cy="100"
                          r="80"
                          fill="transparent"
                          stroke="#EF4444"
                          strokeWidth="40"
                          strokeDasharray={`${(stats.poorStudents / filteredStudents.length) * 251.2} 251.2`}
                          strokeDashoffset={`-${((stats.goodStudents + stats.fairStudents) / filteredStudents.length) * 251.2}`}
                          transform="rotate(-90 100 100)"
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-2xl font-bold text-gray-800">{filteredStudents.length}</span>
                          <span className="text-xs text-gray-500">นักเรียน</span>
                      </div>
                    </div>
                 </div>
                 <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center p-2 bg-green-50 rounded-lg">
                        <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-1"></div>
                        <p className="font-bold text-green-700 text-lg">{stats.goodStudents}</p>
                        <p className="text-xs text-gray-600">ดี (80+)</p>
                    </div>
                    <div className="text-center p-2 bg-yellow-50 rounded-lg">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full mx-auto mb-1"></div>
                        <p className="font-bold text-yellow-700 text-lg">{stats.fairStudents}</p>
                        <p className="text-xs text-gray-600">ปานกลาง (60-79)</p>
                    </div>
                    <div className="text-center p-2 bg-red-50 rounded-lg">
                        <div className="w-3 h-3 bg-red-500 rounded-full mx-auto mb-1"></div>
                        <p className="font-bold text-red-700 text-lg">{stats.poorStudents}</p>
                        <p className="text-xs text-gray-600">ปรับปรุง (&lt;60)</p>
                    </div>
                 </div>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">รายการล่าสุด</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="ค้นหา..." 
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-4">นักเรียน</th>
                            <th className="px-6 py-4">ประเภท</th>
                            <th className="px-6 py-4">คะแนน</th>
                            <th className="px-6 py-4">เหตุผล</th>
                            <th className="px-6 py-4">วันที่</th>
                        </tr>
                    </thead>
                    <tbody>
                        {behaviorRecords.slice(0, 5).map(record => {
                           const student = students.find(s => s.id === record.student);
                           return (
                            <tr key={record.id} className="bg-white border-b hover:bg-gray-50 transition-colors group">
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center">
                                        <span className="font-bold text-orange-600">
                                          {student ? `${student.first_name.charAt(0)}${student.last_name.charAt(0)}` : 'N/A'}
                                        </span>
                                      </div>
                                      <div>
                                        <p>{student ? `${student.first_name} ${student.last_name}` : 'ไม่พบชื่อ'}</p>
                                        <p className="text-xs text-gray-500">ป.{student?.grade}/{student?.classroom}</p>
                                      </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold flex w-fit items-center gap-1 ${
                                        record.behavior_type === 'add' 
                                          ? 'bg-green-100 text-green-800' 
                                          : 'bg-red-100 text-red-800'
                                    }`}>
                                        {record.behavior_type === 'add' ? (
                                          <>
                                            <TrendingUp size={12} />
                                            <span>เพิ่ม</span>
                                          </>
                                        ) : (
                                          <>
                                            <TrendingDown size={12} />
                                            <span>หัก</span>
                                          </>
                                        )}
                                    </span>
                                </td>
                                <td className={`px-6 py-4 font-bold text-lg ${record.behavior_type === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                                    {record.behavior_type === 'add' ? '+' : '-'}{record.points}
                                </td>
                                <td className="px-6 py-4 text-gray-700 max-w-xs truncate">{record.reason}</td>
                                <td className="px-6 py-4">
                                  <div className="text-gray-500 text-sm bg-gray-100 py-1 px-2 rounded-lg inline-block">
                                    {new Date(record.date_recorded).toLocaleDateString('th-TH')}
                                  </div>
                                </td>
                            </tr>
                           );
                        })}
                        {behaviorRecords.length === 0 && (
                            <tr>
                                <td colSpan="5" className="text-center py-8 text-gray-500">
                                  <div className="flex flex-col items-center justify-center">
                                    <Activity className="w-12 h-12 text-gray-300 mb-2" />
                                    <span>ไม่มีข้อมูลพฤติกรรมในช่วงเวลานี้</span>
                                  </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
              </div>
              {behaviorRecords.length > 0 && (
                <div className="mt-4 flex justify-end">
                  <button className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                    <span>ดูทั้งหมด</span>
                    <ChevronDown size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced StatCard component
const StatCard = ({ icon, title, value, color, subtitle, trend }) => {
  const colors = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', iconBg: 'from-blue-500 to-blue-600' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600', iconBg: 'from-orange-500 to-orange-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600', iconBg: 'from-green-500 to-green-600' },
    red: { bg: 'bg-red-100', text: 'text-red-600', iconBg: 'from-red-500 to-red-600' },
  };

  const colorSet = colors[color] || colors.orange;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{trend.value}%</span>
              <span className="text-gray-400">จากเดือนก่อน</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorSet.iconBg} text-white shadow-md group-hover:scale-110 transition-transform`}>
          {React.cloneElement(icon, { className: 'h-6 w-6' })}
        </div>
      </div>
    </div>
  );
};

export default BehaviorReport;