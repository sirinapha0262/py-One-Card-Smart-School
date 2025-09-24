// DashboardLayout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, useLocation } from 'react-router-dom';
// --- ICONS ---
// Added the missing UserCheck icon for the profile page
import { School, User, Shield, GraduationCap, RefreshCw, Hash, CreditCard, Home, Info, AlertTriangle, CheckCircle, UserCheck } from 'lucide-react'; 
import Navbar from './Navbar'
import AddUserPage from './AddUserPage'
import UserManagementPage from './UserManagementPage '
import AddStudentPage from './AddStudent'
import ManageStudents from './ManageStudents'
import SearchStudents from './SearchStudents'
import BehaviorScores from './BehaviorScores'
import BehaviorReport from './BehaviorReport';
import StudentStatus from './StudentStatus';
import MyStudents from './MyStudents'
import AttendanceCheck from './AttendanceCheck'
import MyAttendance from './MyAttendance';
import MyAttendancepp from './MyAttendancepp';
import MyBehavior from './MyBehavior';
import AttendanceReport from './AttendanceReport';
import DailyCheck from './DailyCheck';
import FixAttendance from './FixAttendance';
import './../App.css';

const DashboardLayout = ({ userRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState('welcome');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    username: '',
    firstName: '',
    lastName: '',
    role: '',
    displayName: '',
    // Added new state for student-specific data
    studentId: '',
    rfidCode: '',
    className: '',
    room: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");

  // Map page IDs from Navbar to URL paths
  const pageRoutes = {
    'welcome': '',
    // Admin & Discipline Teacher
    'add-user': 'add-user',
    'manage-users': 'manage-users',
    'add-student': 'add-student',
    'manage-students': 'manage-students',
    'search-students': 'search-students',
    'behavior-scores': 'behavior-scores',
    'attendance-report': 'attendance-report',
    'behavior-report': 'behavior-report',
    'student-status': 'student-status',
    'year-update': 'year-update',
    // Discipline Teacher only
    'attendance-check': 'attendance-check',
    'late-absent-stats': 'late-absent-stats',
    // Homeroom Teacher
    'my-students': 'my-students',
    'class-attendance': 'class-attendance',
    'class-behavior': 'class-behavior',
    'class-summary': 'class-summary',
    // Duty Teacher
    'daily-check': 'daily-check',
    'fix-attendance': 'fix-attendance',
    'report-issues': 'report-issues',
    // Student
    'my-profile': 'my-profile',
    'my-attendancepp': 'my-attendancepp',
    'attendance-stats': 'attendance-stats',
    'my-behavior': 'my-behavior',
  };

  // Sync currentPage with URL
  useEffect(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1];
    
    if (lastSegment === userRole) {
      setCurrentPage('welcome');
    } else {
      const pageId = Object.entries(pageRoutes).find(([id, path]) => path === lastSegment)?.[0];
      if (pageId) {
        setCurrentPage(pageId);
      }
    }
  }, [location.pathname, userRole]);

  useEffect(() => {
    const token = localStorage.getItem('access');
    if (!token) {
      navigate('/');
      return;
    }

    const username = localStorage.getItem('username') || '';
    const firstName = localStorage.getItem('first_name') || '';
    const lastName = localStorage.getItem('last_name') || '';
    const role = localStorage.getItem('role') || '';

    if (role !== userRole) {
      navigate('/');
      return;
    }

    let displayName = `${firstName} ${lastName}`.trim() || username;

    // --- MODIFIED SECTION ---
    // Fetch student-specific data from localStorage
    const studentId = role === 'student' ? localStorage.getItem('student_id') || '' : '';
    const rfidCode = role === 'student' ? localStorage.getItem('rfid_code') || '' : '';
    const className = role === 'student' ? localStorage.getItem('class_name') || '' : '';
    const homeroomTeacher = role === 'student' ? localStorage.getItem('homeroom_teacher') || '' : '';
    const room = role === 'student' ? localStorage.getItem('room') || '' : '';

    setUserInfo({
      username,
      firstName,
      lastName,
      role,
      displayName,
      // Set new student data
      studentId,
      rfidCode,
      className,
      homeroomTeacher,
      room,
    });

    setIsLoading(false);
    setSuccessMessage(`ยินดีต้อนรับ, ${displayName}!`);
  }, [navigate, userRole]);

  const handlePageChange = (pageId) => {
    setCurrentPage(pageId);
    
    const path = pageRoutes[pageId];
    if (path !== undefined) {
      navigate(path ? `/${userRole}/${path}` : `/${userRole}`);
    } else {
      navigate(`/${userRole}`);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setSuccessMessage('คุณออกจากระบบแล้ว!');
    navigate('/');
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      'admin': 'ผู้ดูแลระบบ',
      'discipline_teacher': 'ครูฝ่ายปกครอง',
      'homeroom_teacher': 'ครูประจำชั้น',
      'duty_teacher': 'ครูเวรประจำวัน',
      'student': 'นักเรียน'
    };
    return roleNames[role] || role;
  };

  const handleUserAdded = (newUser) => {
    console.log('User added:', newUser);
    setSuccessMessage(`เพิ่มผู้ใช้ ${newUser.username} สำเร็จ!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar
        currentPage={currentPage}
        setCurrentPage={handlePageChange}
        userRole={userInfo.role}
        userName={userInfo.displayName}
        onLogout={handleLogout}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />
      
      <main className={`pt-16 sm:pt-18 transition-transform duration-300 ${isMenuOpen ? 'lg:ml-80' : ''}`}>
        <Routes>
          <Route path="/" element={
            <WelcomePage 
              userInfo={userInfo} 
              getRoleDisplayName={getRoleDisplayName} 
              successMessage={successMessage} 
            />
          } />
          
          {/* Shared Components */}
          <Route path="/add-user" element={<AddUserPage onUserAdded={handleUserAdded} />} />
          <Route path="/manage-users" element={<UserManagementPage />} />
          <Route path="/add-student" element={<AddStudentPage />} />
          <Route path="/manage-students" element={<ManageStudents />} />
          <Route path="/search-students" element={<SearchStudents />} />
          <Route path="/behavior-scores" element={<BehaviorScores />} />
          <Route path="/behavior-report" element={<BehaviorReport />} />
          <Route path="/student-status" element={<StudentStatus />} />
          <Route path="/my-students" element={<MyStudents />} />
          <Route path="/attendance-check" element={<AttendanceCheck />} />
          <Route path="/my-behavior" element={<MyBehavior />} />
          <Route path="/attendance-report" element={<AttendanceReport />} />
          
          <Route path="/my-profile" element={
            <ProfilePage 
              userInfo={userInfo} 
              getRoleDisplayName={getRoleDisplayName} 
            />
          } />
          

          <Route path="/my-attendance" element={<MyAttendance />} />
          <Route path="/my-attendancepp" element={<MyAttendancepp  />} />


          {/* Placeholders for new pages */}
          <Route path="/year-update" element={<DefaultPage currentPage="year-update" />} />
          <Route path="/late-absent-stats" element={<DefaultPage currentPage="late-absent-stats" />} />
          <Route path="/class-attendance" element={<DefaultPage currentPage="class-attendance" />} />
          <Route path="/class-behavior" element={<DefaultPage currentPage="class-behavior" />} />
          <Route path="/class-summary" element={<DefaultPage currentPage="class-summary" />} />
          <Route path="/daily-check" element={<DailyCheck />} />
          <Route path="/fix-attendance" element={<FixAttendance />} />
          <Route path="/report-issues" element={<DefaultPage currentPage="report-issues" />} />

          <Route path="/attendance-stats" element={<DefaultPage currentPage="attendance-stats" />} />
          <Route path="/my-behavior" element={<DefaultPage currentPage="my-behavior" />} />

          {/* Fallback for any other route */}
          <Route path="/*" element={<DefaultPage currentPage={currentPage} />} />
        </Routes>
      </main>
    </div>
  );
};


// Welcome Page Component
const WelcomePage = ({ userInfo, getRoleDisplayName, successMessage }) => {
  const [currentDateTime, setCurrentDateTime] = useState("");

  useEffect(() => {
    const updateDateTime = () => {
      const date = new Date();
      const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: 'numeric', 
        minute: 'numeric', 
        second: 'numeric' 
      };
      const formattedDate = date.toLocaleString('th-TH', options);
      setCurrentDateTime(formattedDate);
    };

    const interval = setInterval(updateDateTime, 1000);
    updateDateTime();

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-3 py-4 sm:px-4 sm:py-6 lg:px-8 lg:py-8 max-w-7xl mx-auto">
      {successMessage && (
        <div className="mb-4 sm:mb-6 bg-gradient-to-r from-green-500 to-green-600 text-white p-3 sm:p-4 rounded-lg shadow-lg animate-fade-in">
          
          <div className="flex items-center">
            <div className="flex-shrink-0 mr-2 sm:mr-3">
              <svg className="w-3 h-3 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="font-medium text-sm sm:text-base break-words">{successMessage}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <School className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mb-2 break-words">
              ยินดีต้อนรับ, {userInfo.displayName}!
            </h1>
            <div className="text-sm sm:text-base lg:text-lg text-gray-600 mb-4 break-words">
              คุณเข้าสู่ระบบในฐานะ: <br className="sm:hidden" />
              <span className="font-semibold text-blue-600">{getRoleDisplayName(userInfo.role)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-lg border border-blue-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center flex-wrap">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
                <span>การใช้งาน</span>
              </h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                กรุณาเลือกหน้าที่คุณต้องการจากเมนูด้านบน เพื่อเริ่มใช้งานระบบ
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 sm:p-6 rounded-lg border border-green-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center flex-wrap">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>วันเวลาปัจจุบัน</span>
              </h3>
              <div className="bg-white p-2 sm:p-3 rounded border overflow-hidden">
                <p className="text-gray-600 font-mono text-xs sm:text-sm break-all">
                  {currentDateTime}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


// Profile Page Component - Compact Version
const ProfilePage = ({ userInfo, getRoleDisplayName }) => {
  const InfoRow = ({ icon, label, value, isMono = false }) => (
    <div className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200">
      <div className="flex-shrink-0 text-orange-500 mt-0.5">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-xs font-semibold text-gray-800 ${isMono ? 'font-mono' : ''}`}>
          {value || '-'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="p-3 sm:p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="h-20 bg-gradient-to-r from-orange-500 to-yellow-400"></div>

          <div className="px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-8">
              <img
                className="h-19 w-19 rounded-full ring-4 ring-white object-cover"
                src={`https://ui-avatars.com/api/?name=${userInfo.firstName}+${userInfo.lastName}&background=f97316&color=ffffff&size=128&bold=true`}
                alt="Profile Avatar"
              />
              <div className="mt-2 sm:mt-0 sm:ml-4 text-center sm:text-left">
                <h1 className="text-lg font-bold text-gray-900">{userInfo.displayName}</h1>
                <p className="text-sm text-gray-600">{getRoleDisplayName(userInfo.role)}</p>
              </div>
            </div>
          </div>

          <div className="p-3 sm:p-4">
            <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 mb-3">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-2">
                <User className="w-4 h-4 text-orange-500" />
                ข้อมูลส่วนตัว
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-3">
                <InfoRow icon={<User size={16} />} label="ชื่อจริง" value={userInfo.firstName} />
                <InfoRow icon={<User size={16} />} label="นามสกุล" value={userInfo.lastName} />
                <InfoRow icon={<User size={16} />} label="ชื่อผู้ใช้งาน" value={userInfo.username} isMono />
                <InfoRow icon={<Shield size={16} />} label="ตำแหน่ง" value={getRoleDisplayName(userInfo.role)} />
              </div>
            </div>

            {userInfo.role === 'student' && (
              <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 mb-3">
                <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4 text-orange-500" />
                  ข้อมูลนักเรียน
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-3">
                  <InfoRow icon={<Hash size={16} />} label="รหัสนักเรียน" value={userInfo.studentId} isMono />
                  <InfoRow icon={<CreditCard size={16} />} label="รหัส RFID" value={userInfo.rfidCode} isMono />
                  <InfoRow icon={<GraduationCap size={16} />} label="ชั้นเรียน" value={userInfo.className ? `ป.${userInfo.className}` : '-'} />
                  <InfoRow icon={<Home size={16} />} label="ห้อง" value={userInfo.room || '-'} />
                  <InfoRow icon={<UserCheck size={16} />} label="ชื่อครูประจำชั้น" value={userInfo.homeroomTeacher || '-'} />
                </div>
              </div>
            )}

            <div className="mb-3">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-orange-500" />
                สถานะบัญชี
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 bg-green-50 text-green-800 p-2 rounded-lg border border-green-200">
                  <CheckCircle className="w-4 h-4" />
                  <div>
                    <p className="font-semibold text-xs">สถานะ</p>
                    <p className="text-xs">ใช้งานได้</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-green-50 text-green-800 p-2 rounded-lg border border-green-200">
                  <CheckCircle className="w-4 h-4" />
                  <div>
                    <p className="font-semibold text-xs">การเข้าสู่ระบบ</p>
                    <p className="text-xs">เข้าสู่ระบบแล้ว</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800 text-sm">หมายเหตุ</h3>
                  <p className="text-xs text-yellow-700">
                    หากท่านต้องการแก้ไขข้อมูลส่วนตัว กรุณาติดต่อผู้ดูแลระบบเพื่อดำเนินการ
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Default Page Component
const DefaultPage = ({ currentPage }) => (
  <div className="px-3 py-4 sm:px-4 sm:py-6 lg:px-8 lg:py-8 max-w-7xl mx-auto">
    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mb-4 sm:mb-6 break-words">
      {currentPage.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ')}
    </h1>
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="p-6">
        <p className="text-gray-600 text-center">
          หน้านี้อยู่ระหว่างการพัฒนา
        </p>
      </div>
    </div>
  </div>
);
export default DashboardLayout;