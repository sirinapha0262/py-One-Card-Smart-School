import React, { useState } from 'react';
import { 
  User, Lock, School, Users, BookOpen, Shield, UserCheck, GraduationCap, 
  Plus, Edit, Trash2, X, Search, Calendar, BarChart3, FileText, Camera,
  CreditCard, AlertCircle, Settings, Database, UserPlus
} from 'lucide-react';

const SmartSchoolAdmin = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // ฟอร์มเพิ่มข้อมูลผู้ใช้ใหม่
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: '',
    permissions: []
  });

  // ฟอร์มเพิ่มข้อมูลนักเรียน
  const [newStudent, setNewStudent] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    grade: '',
    classroom: '',
    rfidCard: '',
    photo: null,
    parentContact: '',
    birthDate: '',
    address: ''
  });

  // ฟอร์มค้นหา
  const [searchFilters, setSearchFilters] = useState({
    name: '',
    grade: '',
    classroom: '',
    role: ''
  });

  // ข้อมูลจำลอง
  const [users, setUsers] = useState([
    { id: 1, firstName: 'สมชาย', lastName: 'ใจดี', email: 'somchai@school.th', role: 'homeroom_teacher', permissions: ['view_students', 'edit_behavior'] },
    { id: 2, firstName: 'สมหญิง', lastName: 'รักเรียน', email: 'somying@school.th', role: 'discipline_teacher', permissions: ['view_all_students', 'edit_behavior', 'view_reports'] },
    { id: 3, firstName: 'สมศักดิ์', lastName: 'เก่งมาก', email: 'somsak@school.th', role: 'duty_teacher', permissions: ['view_attendance', 'edit_attendance'] },
    { id: 4, firstName: 'สมปอง', lastName: 'ขยันเรียน', email: 'sompong@school.th', role: 'student', permissions: ['view_own_data'] },
    { id: 5, firstName: 'สมใจ', lastName: 'ดีงาม', email: 'somjai@school.th', role: 'admin', permissions: ['all'] }
  ]);

  const [students, setStudents] = useState([
    { id: 1, studentId: 'S001', firstName: 'ด.ช.อนุชา', lastName: 'สมใส', grade: 'ป.1', classroom: '1/1', rfidCard: 'RFID001', behaviorScore: 85, status: 'active' },
    { id: 2, studentId: 'S002', firstName: 'ด.ญ.สุดา', lastName: 'ใจดี', grade: 'ป.2', classroom: '2/1', rfidCard: 'RFID002', behaviorScore: 92, status: 'active' },
    { id: 3, studentId: 'S003', firstName: 'ด.ช.วิชัย', lastName: 'เก่งกล้า', grade: 'ป.3', classroom: '3/2', rfidCard: 'RFID003', behaviorScore: 78, status: 'active' },
    { id: 4, studentId: 'S004', firstName: 'ด.ญ.นภา', lastName: 'รักเรียน', grade: 'ป.4', classroom: '4/1', rfidCard: 'RFID004', behaviorScore: 88, status: 'active' },
    { id: 5, studentId: 'S005', firstName: 'ด.ช.สมชาย', lastName: 'ขยันขัน', grade: 'ป.5', classroom: '5/2', rfidCard: 'RFID005', behaviorScore: 95, status: 'active' }
  ]);

  const [attendanceData, setAttendanceData] = useState([
    { studentId: 'S001', date: '2024-01-15', timeIn: '07:30', timeOut: '15:30', status: 'present' },
    { studentId: 'S002', date: '2024-01-15', timeIn: '07:45', timeOut: '15:30', status: 'late' },
    { studentId: 'S003', date: '2024-01-15', timeIn: null, timeOut: null, status: 'absent' },
    { studentId: 'S004', date: '2024-01-15', timeIn: '07:25', timeOut: '15:30', status: 'present' },
    { studentId: 'S005', date: '2024-01-15', timeIn: '07:35', timeOut: '15:30', status: 'present' }
  ]);

  const mockUsers = {
    'admin001': { password: 'admin123', role: 'admin', name: 'ผู้ดูแลระบบ' }
  };

  const roleNames = {
    admin: 'ผู้ดูแลระบบ',
    discipline_teacher: 'ครูฝ่ายปกครอง',
    homeroom_teacher: 'ครูประจำชั้น',
    duty_teacher: 'ครูเวรประจำวัน',
    student: 'นักเรียน'
  };

  const gradeOptions = ['ป.1', 'ป.2', 'ป.3', 'ป.4', 'ป.5', 'ป.6'];
  const classroomOptions = ['1/1', '1/2', '2/1', '2/2', '3/1', '3/2', '4/1', '4/2', '5/1', '5/2', '6/1', '6/2'];

  const permissionOptions = [
    { id: 'view_students', name: 'ดูข้อมูลนักเรียน' },
    { id: 'edit_students', name: 'แก้ไขข้อมูลนักเรียน' },
    { id: 'view_attendance', name: 'ดูข้อมูลการเข้าเรียน' },
    { id: 'edit_attendance', name: 'แก้ไขข้อมูลการเข้าเรียน' },
    { id: 'edit_behavior', name: 'แก้ไขคะแนนพฤติกรรม' },
    { id: 'view_reports', name: 'ดูรายงาน' },
    { id: 'manage_users', name: 'จัดการผู้ใช้' },
    { id: 'all', name: 'สิทธิ์ทั้งหมด' }
  ];

  const handleLogin = () => {
    setError('');
    const user = mockUsers[credentials.username];
    
    if (!user) {
      setError('ไม่พบชื่อผู้ใช้ในระบบ');
      return;
    }

    if (user.password !== credentials.password) {
      setError('รหัสผ่านไม่ถูกต้อง');
      return;
    }

    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setCurrentPage('login');
    setCredentials({ username: '', password: '' });
    setError('');
  };

  const handleInputChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const handleNewUserChange = (e) => {
    if (e.target.name === 'permissions') {
      const value = e.target.value;
      const currentPermissions = newUser.permissions;
      
      if (currentPermissions.includes(value)) {
        setNewUser({
          ...newUser,
          permissions: currentPermissions.filter(p => p !== value)
        });
      } else {
        setNewUser({
          ...newUser,
          permissions: [...currentPermissions, value]
        });
      }
    } else {
      setNewUser({
        ...newUser,
        [e.target.name]: e.target.value
      });
    }
  };

  const handleNewStudentChange = (e) => {
    if (e.target.name === 'photo') {
      setNewStudent({
        ...newStudent,
        photo: e.target.files[0]
      });
    } else {
      setNewStudent({
        ...newStudent,
        [e.target.name]: e.target.value
      });
    }
  };

  const handleAddUser = () => {
    if (!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.password || !newUser.role) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const newId = Math.max(...users.map(u => u.id)) + 1;
    setUsers([...users, { ...newUser, id: newId }]);
    setNewUser({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: '',
      permissions: []
    });
    alert('เพิ่มข้อมูลผู้ใช้สำเร็จ');
  };

  const handleAddStudent = () => {
    if (!newStudent.studentId || !newStudent.firstName || !newStudent.lastName || !newStudent.grade || !newStudent.classroom) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const newId = Math.max(...students.map(s => s.id)) + 1;
    setStudents([...students, { ...newStudent, id: newId, behaviorScore: 0, status: 'active' }]);
    setNewStudent({
      studentId: '',
      firstName: '',
      lastName: '',
      grade: '',
      classroom: '',
      rfidCard: '',
      photo: null,
      parentContact: '',
      birthDate: '',
      address: ''
    });
    alert('เพิ่มข้อมูลนักเรียนสำเร็จ');
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    setUsers(users.filter(u => u.id !== userToDelete.id));
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const handleUpdateBehaviorScore = (studentId, newScore) => {
    setStudents(students.map(student => 
      student.id === studentId ? { ...student, behaviorScore: newScore } : student
    ));
  };

  const handleUpdateStudentStatus = (studentId, newStatus) => {
    setStudents(students.map(student => 
      student.id === studentId ? { ...student, status: newStatus } : student
    ));
  };

  const filteredStudents = students.filter(student => {
    return (!searchFilters.name || student.firstName.includes(searchFilters.name) || student.lastName.includes(searchFilters.name)) &&
           (!searchFilters.grade || student.grade === searchFilters.grade) &&
           (!searchFilters.classroom || student.classroom === searchFilters.classroom);
  });

  const filteredUsers = users.filter(user => {
    return (!searchFilters.name || user.firstName.includes(searchFilters.name) || user.lastName.includes(searchFilters.name)) &&
           (!searchFilters.role || user.role === searchFilters.role);
  });

  // Sidebar Component
  const Sidebar = () => (
    <div className="w-80 bg-slate-600 min-h-screen p-6 text-white">
      <div className="flex items-center mb-8">
        <School className="w-8 h-8 mr-2" />
        <h1 className="text-xl font-bold">Smart School</h1>
      </div>
      
      <nav className="space-y-2">
        <div className="text-xs text-gray-300 uppercase tracking-wider mb-2">จัดการผู้ใช้</div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'add-user' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('add-user')}
        >
          <UserPlus className="w-5 h-5 mr-3" />
          <span className="text-sm">เพิ่มข้อมูลผู้ใช้ระบบ</span>
        </div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'manage-users' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('manage-users')}
        >
          <Edit className="w-5 h-5 mr-3" />
          <span className="text-sm">แก้ไขข้อมูลผู้ใช้ระบบ</span>
        </div>
        
        <div className="text-xs text-gray-300 uppercase tracking-wider mb-2 mt-4">จัดการนักเรียน</div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'add-student' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('add-student')}
        >
          <Plus className="w-5 h-5 mr-3" />
          <span className="text-sm">เพิ่มข้อมูลนักเรียน</span>
        </div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'manage-students' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('manage-students')}
        >
          <GraduationCap className="w-5 h-5 mr-3" />
          <span className="text-sm">แก้ไขข้อมูลนักเรียน</span>
        </div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'search-students' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('search-students')}
        >
          <Search className="w-5 h-5 mr-3" />
          <span className="text-sm">ค้นหานักเรียน</span>
        </div>
        
        <div className="text-xs text-gray-300 uppercase tracking-wider mb-2 mt-4">จัดการคะแนนพฤติกรรม</div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'behavior-scores' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('behavior-scores')}
        >
          <BookOpen className="w-5 h-5 mr-3" />
          <span className="text-sm">บันทึกคะแนนพฤติกรรม</span>
        </div>
        
        <div className="text-xs text-gray-300 uppercase tracking-wider mb-2 mt-4">รายงานและสถิติ</div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'attendance-report' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('attendance-report')}
        >
          <BarChart3 className="w-5 h-5 mr-3" />
          <span className="text-sm">รายงานการเข้า-ออกโรงเรียน</span>
        </div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'status-management' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('status-management')}
        >
          <AlertCircle className="w-5 h-5 mr-3" />
          <span className="text-sm">จัดการสถานะนักเรียน</span>
        </div>
        <div 
          className={`flex items-center p-3 rounded-lg cursor-pointer ${currentPage === 'year-update' ? 'bg-slate-500' : 'hover:bg-slate-500'}`}
          onClick={() => setCurrentPage('year-update')}
        >
          <Database className="w-5 h-5 mr-3" />
          <span className="text-sm">ปรับปรุงปีการศึกษา</span>
        </div>
      </nav>
      
      <div className="absolute bottom-6 left-6 right-6">
        <button 
          onClick={handleLogout}
          className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          ออกจากระบบ
        </button>
      </div>
    </div>
  );

  // Delete Confirmation Modal
  const DeleteModal = () => (
    showDeleteModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-red-600">ยืนยันการลบข้อมูล</h3>
            <button onClick={handleCancelDelete}>
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <p className="text-gray-700 mb-6">
            คุณต้องการลบข้อมูลของ <strong>{userToDelete?.firstName} {userToDelete?.lastName}</strong> ใช่หรือไม่?<br/>
            การลบข้อมูลนี้ไม่สามารถย้อนกลับได้
          </p>
          <div className="flex justify-end space-x-3">
            <button 
              onClick={handleCancelDelete}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              ยกเลิก
            </button>
            <button 
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              ลบข้อมูล
            </button>
          </div>
        </div>
      </div>
    )
  );

  // Login Page
  if (currentPage === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  เข้าสู่ข้อมูลระบบ
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ชื่อผู้ใช้
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={credentials.username}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกชื่อผู้ใช้"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    รหัสผ่าน
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={credentials.password}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกรหัสผ่าน"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ตำแหน่ง
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value="">เลือกตำแหน่ง</option>
                    <option value="admin">ผู้ดูแลระบบ</option>
                    <option value="discipline_teacher">ครูฝ่ายปกครอง</option>
                    <option value="homeroom_teacher">ครูประจำชั้น</option>
                    <option value="duty_teacher">ครูเวรประจำวัน</option>
                    <option value="student">นักเรียน</option>
                  </select>
                </div>

                {error && (
                  <div className="text-red-500 text-sm text-center">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleLogin}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                  เข้าสู่ระบบ
                </button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">ทดสอบระบบ:</h3>
                <div className="text-xs text-gray-600">
                  <div><strong>Admin:</strong> admin001 / admin123</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Add User Page
  if (currentPage === 'add-user') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  เพิ่มข้อมูลผู้ใช้ระบบ
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ชื่อ *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={newUser.firstName}
                    onChange={handleNewUserChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกชื่อ"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    นามสกุล *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={newUser.lastName}
                    onChange={handleNewUserChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกนามสกุล"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    อีเมล *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleNewUserChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกอีเมล"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    รหัสผ่าน *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={newUser.password}
                    onChange={handleNewUserChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="กรอกรหัสผ่าน"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ตำแหน่ง *
                  </label>
                  <select
                    name="role"
                    value={newUser.role}
                    onChange={handleNewUserChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกตำแหน่ง</option>
                    <option value="admin">ผู้ดูแลระบบ</option>
                    <option value="discipline_teacher">ครูฝ่ายปกครอง</option>
                    <option value="homeroom_teacher">ครูประจำชั้น</option>
                    <option value="duty_teacher">ครูเวรประจำวัน</option>
                    <option value="student">นักเรียน</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    กำหนดสิทธิ์การเข้าถึง
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {permissionOptions.map(permission => (
                      <label key={permission.id} className="flex items-center">
                        <input
                          type="checkbox"
                          name="permissions"
                          value={permission.id}
                          checked={newUser.permissions.includes(permission.id)}
                          onChange={handleNewUserChange}
                          className="mr-2"
                        />
                        <span className="text-sm">{permission.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={handleAddUser}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Add Student Page
  if (currentPage === 'add-student') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  เพิ่มข้อมูลนักเรียน
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    รหัสประจำตัวนักเรียน *
                  </label>
                  <input
                    type="text"
                    name="studentId"
                    value={newStudent.studentId}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="เช่น S001"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ชื่อ-นามสกุล *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      name="firstName"
                      value={newStudent.firstName}
                      onChange={handleNewStudentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="ชื่อ"
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={newStudent.lastName}
                      onChange={handleNewStudentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="นามสกุล"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ระดับชั้น *
                  </label>
                  <select
                    name="grade"
                    value={newStudent.grade}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกระดับชั้น</option>
                    {gradeOptions.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ห้อง *
                  </label>
                  <select
                    name="classroom"
                    value={newStudent.classroom}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกห้อง</option>
                    {classroomOptions.map(classroom => (
                      <option key={classroom} value={classroom}>{classroom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    รหัส RFID Card
                  </label>
                  <input
                    type="text"
                    name="rfidCard"
                    value={newStudent.rfidCard}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="เช่น RFID001"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    รูปภาพใบหน้า
                  </label>
                  <div className="flex items-center space-x-2">
                    <Camera className="w-5 h-5 text-gray-400" />
                    <input
                      type="file"
                      name="photo"
                      accept="image/*"
                      onChange={handleNewStudentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    วันเกิด
                  </label>
                  <input
                    type="date"
                    name="birthDate"
                    value={newStudent.birthDate}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    เบอร์ติดต่อผู้ปกครอง
                  </label>
                  <input
                    type="tel"
                    name="parentContact"
                    value={newStudent.parentContact}
                    onChange={handleNewStudentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0XX-XXX-XXXX"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ที่อยู่
                  </label>
                  <textarea
                    name="address"
                    value={newStudent.address}
                    onChange={handleNewStudentChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="ที่อยู่เต็ม"
                  />
                </div>
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={handleAddStudent}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300"
                >
                  บันทึกข้อมูลนักเรียน
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Search Students Page
  if (currentPage === 'search-students') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  ค้นหาข้อมูลนักเรียน
                </h2>
              </div>

              {/* Search Filters */}
              <div className="grid grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ชื่อ-นามสกุล
                  </label>
                  <input
                    type="text"
                    value={searchFilters.name}
                    onChange={(e) => setSearchFilters({...searchFilters, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="ค้นหาชื่อ"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ระดับชั้น
                  </label>
                  <select
                    value={searchFilters.grade}
                    onChange={(e) => setSearchFilters({...searchFilters, grade: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">ทุกระดับชั้น</option>
                    {gradeOptions.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    ห้อง
                  </label>
                  <select
                    value={searchFilters.classroom}
                    onChange={(e) => setSearchFilters({...searchFilters, classroom: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">ทุกห้อง</option>
                    {classroomOptions.map(classroom => (
                      <option key={classroom} value={classroom}>{classroom}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setSearchFilters({name: '', grade: '', classroom: ''})}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg"
                  >
                    ล้างการค้นหา
                  </button>
                </div>
              </div>

              {/* Results */}
              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-blue-500">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">รหัสนักเรียน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ-นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ระดับชั้น</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ห้อง</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">RFID</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">คะแนนพฤติกรรม</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{student.studentId}</td>
                        <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                        <td className="px-4 py-3">{student.grade}</td>
                        <td className="px-4 py-3">{student.classroom}</td>
                        <td className="px-4 py-3">{student.rfidCard}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-sm ${
                            student.behaviorScore >= 90 ? 'bg-green-100 text-green-800' :
                            student.behaviorScore >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {student.behaviorScore} คะแนน
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-sm ${
                            student.status === 'active' ? 'bg-green-100 text-green-800' :
                            student.status === 'inactive' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {student.status === 'active' ? 'กำลังศึกษา' : 
                             student.status === 'inactive' ? 'สิ้นสุดการศึกษา' : 'พักการศึกษา'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {filteredStudents.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    ไม่พบข้อมูลนักเรียนที่ตรงกับเงื่อนไขการค้นหา
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Behavior Scores Page
  if (currentPage === 'behavior-scores') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  บันทึกและแก้ไขคะแนนพฤติกรรม
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-purple-500">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">รหัสนักเรียน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ-นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ระดับชั้น</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ห้อง</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">คะแนนปัจจุบัน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">แก้ไขคะแนน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{student.studentId}</td>
                        <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                        <td className="px-4 py-3">{student.grade}</td>
                        <td className="px-4 py-3">{student.classroom}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-sm font-semibold ${
                            student.behaviorScore >= 90 ? 'bg-green-100 text-green-800' :
                            student.behaviorScore >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {student.behaviorScore} คะแนน
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              defaultValue={student.behaviorScore}
                              className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                              onBlur={(e) => handleUpdateBehaviorScore(student.id, parseInt(e.target.value))}
                            />
                            <button
                              onClick={() => handleUpdateBehaviorScore(student.id, parseInt(document.querySelector(`input[defaultValue="${student.behaviorScore}"]`).value))}
                              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                            >
                              บันทึก
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Attendance Report Page
  if (currentPage === 'attendance-report') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  รายงานการเข้า-ออกโรงเรียน
                </h2>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-green-100 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-800">
                    {attendanceData.filter(a => a.status === 'present').length}
                  </div>
                  <div className="text-green-600 text-sm">มาเรียนตรงเวลา</div>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-800">
                    {attendanceData.filter(a => a.status === 'late').length}
                  </div>
                  <div className="text-yellow-600 text-sm">มาสาย</div>
                </div>
                <div className="bg-red-100 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-red-800">
                    {attendanceData.filter(a => a.status === 'absent').length}
                  </div>
                  <div className="text-red-600 text-sm">ขาดเรียน</div>
                </div>
                <div className="bg-blue-100 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-800">
                    {attendanceData.length}
                  </div>
                  <div className="text-blue-600 text-sm">รวมทั้งหมด</div>
                </div>
              </div>

              {/* Attendance Table */}
              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-indigo-500">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">รหัสนักเรียน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ-นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">วันที่</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">เวลาเข้า</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">เวลาออก</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceData.map((record, index) => {
                      const student = students.find(s => s.studentId === record.studentId);
                      return (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3">{record.studentId}</td>
                          <td className="px-4 py-3">{student?.firstName} {student?.lastName}</td>
                          <td className="px-4 py-3">{record.date}</td>
                          <td className="px-4 py-3">{record.timeIn || '-'}</td>
                          <td className="px-4 py-3">{record.timeOut || '-'}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-sm ${
                              record.status === 'present' ? 'bg-green-100 text-green-800' :
                              record.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {record.status === 'present' ? 'มาเรียน' :
                               record.status === 'late' ? 'มาสาย' : 'ขาดเรียน'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Status Management Page
  if (currentPage === 'status-management') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  จัดการสถานะนักเรียน
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-red-500">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">รหัสนักเรียน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ-นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ระดับชั้น</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ห้อง</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">สถานะปัจจุบัน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">เปลี่ยนสถานะ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{student.studentId}</td>
                        <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                        <td className="px-4 py-3">{student.grade}</td>
                        <td className="px-4 py-3">{student.classroom}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-sm ${
                            student.status === 'active' ? 'bg-green-100 text-green-800' :
                            student.status === 'inactive' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {student.status === 'active' ? 'กำลังศึกษา' : 
                             student.status === 'inactive' ? 'สิ้นสุดการศึกษา' : 'พักการศึกษา'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={student.status}
                            onChange={(e) => handleUpdateStudentStatus(student.id, e.target.value)}
                            className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="active">กำลังศึกษา</option>
                            <option value="inactive">สิ้นสุดการศึกษา</option>
                            <option value="suspended">พักการศึกษา</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Year Update Page
  if (currentPage === 'year-update') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  ปรับปรุงข้อมูลปีการศึกษา
                </h2>
              </div>

              <div className="space-y-6">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <div className="flex">
                    <AlertCircle className="w-5 h-5 text-yellow-400 mr-2" />
                    <div>
                      <h3 className="text-lg font-medium text-yellow-800">การปรับปรุงข้อมูลปีการศึกษา</h3>
                      <p className="text-yellow-700 mt-1">
                        การดำเนินการนี้จะปรับปรุงข้อมูลนักเรียนทุกคนให้เป็นปีการศึกษาใหม่ 
                        นักเรียนชั้น ป.6 จะถูกเปลี่ยนสถานะเป็น "สำเร็จการศึกษา"
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-semibold mb-3">ปีการศึกษาปัจจุบัน</h4>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-gray-800">2567</div>
                      <div className="text-gray-600">Academic Year 2024</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-3">ปีการศึกษาใหม่</h4>
                    <div className="bg-blue-100 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-800">2568</div>
                      <div className="text-blue-600">Academic Year 2025</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold mb-4">การเปลี่ยนแปลงที่จะเกิดขึ้น:</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      นักเรียน ป.1 → ป.2, ป.2 → ป.3, ป.3 → ป.4, ป.4 → ป.5, ป.5 → ป.6
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                      นักเรียน ป.6 → สถานะ "สำเร็จการศึกษา"
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      รีเซ็ตคะแนนพฤติกรรมกลับเป็น 0
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                      ล้างข้อมูลการเข้าเรียนของปีที่แล้ว
                    </li>
                  </ul>
                </div>

                <div className="text-center space-x-4">
                  <button
                    onClick={() => {
                      if (confirm('คุณแน่ใจหรือไม่ที่จะปรับปรุงข้อมูลปีการศึกษา? การดำเนินการนี้ไม่สามารถย้อนกลับได้')) {
                        // Update student grades
                        setStudents(students.map(student => {
                          if (student.grade === 'ป.6') {
                            return { ...student, status: 'graduated' };
                          } else {
                            const currentGrade = parseInt(student.grade.replace('ป.', ''));
                            const newGrade = `ป.${currentGrade + 1}`;
                            return { ...student, grade: newGrade, behaviorScore: 0 };
                          }
                        }));
                        
                        // Clear attendance data
                        setAttendanceData([]);
                        
                        alert('ปรับปรุงข้อมูลปีการศึกษาเรียบร้อยแล้ว');
                      }
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition duration-300"
                  >
                    เริ่มปรับปรุงข้อมูล
                  </button>
                  
                  <button
                    onClick={() => alert('สร้างข้อมูลสำรองเรียบร้อยแล้ว')}
                    className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg transition duration-300"
                  >
                    สำรองข้อมูลก่อน
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Manage Users Page
  if (currentPage === 'manage-users') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  แก้ไขข้อมูลผู้ใช้ระบบ
                </h2>
              </div>

              {/* Search Bar */}
              <div className="mb-6 flex space-x-4">
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchFilters.name}
                    onChange={(e) => setSearchFilters({...searchFilters, name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="ค้นหาชื่อผู้ใช้..."
                  />
                </div>
                <div>
                  <select
                    value={searchFilters.role}
                    onChange={(e) => setSearchFilters({...searchFilters, role: e.target.value})}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">ทุกตำแหน่ง</option>
                    <option value="admin">ผู้ดูแลระบบ</option>
                    <option value="discipline_teacher">ครูฝ่ายปกครอง</option>
                    <option value="homeroom_teacher">ครูประจำชั้น</option>
                    <option value="duty_teacher">ครูเวรประจำวัน</option>
                    <option value="student">นักเรียน</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-orange-400">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">ลำดับ</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">อีเมล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ตำแหน่ง</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">สิทธิ์</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">แก้ไข</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ลบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user, index) => (
                      <tr key={user.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{index + 1}</td>
                        <td className="px-4 py-3">{user.firstName}</td>
                        <td className="px-4 py-3">{user.lastName}</td>
                        <td className="px-4 py-3">{user.email}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                            {roleNames[user.role]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs">
                            {user.permissions.includes('all') ? 
                              <span className="text-green-600">สิทธิ์ทั้งหมด</span> :
                              user.permissions.length > 0 ? 
                                `${user.permissions.length} สิทธิ์` : 
                                'ไม่มีสิทธิ์'
                            }
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 flex items-center">
                            <Edit className="w-4 h-4 mr-1" />
                            แก้ไข
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <button 
                            onClick={() => handleDeleteClick(user)}
                            className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 flex items-center"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            ลบ
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  ไม่พบข้อมูลผู้ใช้ที่ตรงกับเงื่อนไขการค้นหา
                </div>
              )}
            </div>
          </div>
        </div>
        <DeleteModal />
      </div>
    );
  }

  // Manage Students Page
  if (currentPage === 'manage-students') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <div className="bg-orange-400 -mx-8 -mt-8 mb-6 p-4 rounded-t-lg">
                <h2 className="text-white text-lg font-semibold text-center">
                  แก้ไขข้อมูลนักเรียน
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded-lg shadow">
                  <thead className="bg-orange-400">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">รหัสนักเรียน</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ชื่อ-นามสกุล</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ระดับชั้น</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ห้อง</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">RFID</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">สถานะ</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">แก้ไข</th>
                      <th className="px-4 py-3 text-left text-white font-semibold">ลบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{student.studentId}</td>
                        <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                        <td className="px-4 py-3">{student.grade}</td>
                        <td className="px-4 py-3">{student.classroom}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <CreditCard className="w-4 h-4 mr-1 text-blue-500" />
                            {student.rfidCard}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-sm ${
                            student.status === 'active' ? 'bg-green-100 text-green-800' :
                            student.status === 'inactive' ? 'bg-red-100 text-red-800' :
                            student.status === 'graduated' ? 'bg-purple-100 text-purple-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {student.status === 'active' ? 'กำลังศึกษา' : 
                             student.status === 'inactive' ? 'สิ้นสุดการศึกษา' : 
                             student.status === 'graduated' ? 'สำเร็จการศึกษา' : 'พักการศึกษา'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 flex items-center">
                            <Edit className="w-4 h-4 mr-1" />
                            แก้ไข
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <button 
                            onClick={() => {
                              if (confirm(`คุณต้องการลบข้อมูลของ ${student.firstName} ${student.lastName} ใช่หรือไม่?`)) {
                                setStudents(students.filter(s => s.id !== student.id));
                                alert('ลบข้อมูลนักเรียนเรียบร้อยแล้ว');
                              }
                            }}
                            className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 flex items-center"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            ลบ
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-8">
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="text-center">
              <School className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-800 mb-4">ยินดีต้อนรับสู่ระบบ Smart School</h2>
              <p className="text-gray-600 mb-8">ระบบจัดการโรงเรียนอัจฉริยะ สำหรับผู้ดูแลระบบ</p>
              
              <div className="grid grid-cols-3 gap-6 mt-8">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-800">จัดการผู้ใช้</h3>
                  <p className="text-sm text-gray-600 mt-1">เพิ่ม แก้ไข ลบ ข้อมูลผู้ใช้งาน</p>
                </div>
                
                <div className="bg-green-50 p-6 rounded-lg">
                  <GraduationCap className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-800">จัดการนักเรียน</h3>
                  <p className="text-sm text-gray-600 mt-1">ข้อมูลนักเรียน RFID รูปภาพ</p>
                </div>
                
                <div className="bg-purple-50 p-6 rounded-lg">
                  <BarChart3 className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-800">รายงานและสถิติ</h3>
                  <p className="text-sm text-gray-600 mt-1">การเข้าเรียน พฤติกรรม</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartSchoolAdmin;