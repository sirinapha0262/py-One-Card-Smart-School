// Navbar.jsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  School, UserPlus, Edit, Search, GraduationCap, BookOpen, BarChart3, AlertCircle, Clock, FileText,
  Users, Menu, X, ChevronDown, LogOut, AlertTriangle, Calendar
} from 'lucide-react';
import './../App.css';

const LogoutModal = ({ isOpen, onConfirm, onCancel }) => {
  // Handle escape key - แก้ไข: ใช้ useCallback เพื่อป้องกัน unnecessary re-creation
  const handleEscape = useCallback((event) => {
    if (event.key === 'Escape' && isOpen) {
      onCancel();
    }
  }, [isOpen, onCancel]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-sm w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">ออกจากระบบ</h3>
              <p className="text-sm text-gray-600">คุณแน่ใจหรือไม่ว่าต้องการออกจากระบบ?</p>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            >
              ยกเลิก
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DateTimeDisplay = React.memo(() => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // แก้ไข: ใช้ useMemo เพื่อป้องกันการคำนวณซ้ำ
  const dateTimeInfo = useMemo(() => {
    const thaiYear = currentTime.getFullYear() + 543;
    const day = currentTime.getDate().toString().padStart(2, '0');
    const month = (currentTime.getMonth() + 1).toString().padStart(2, '0');
    const hours = currentTime.getHours().toString().padStart(2, '0');
    const minutes = currentTime.getMinutes().toString().padStart(2, '0');
    const seconds = currentTime.getSeconds().toString().padStart(2, '0');
    
    const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
    const dayName = thaiDays[currentTime.getDay()];

    return {
      formattedDate: `${day}/${month}/${thaiYear}`,
      formattedTime: `${hours}:${minutes}:${seconds}`,
      dayName
    };
  }, [currentTime]);

  return (
    <div className={`flex items-center space-x-2 text-xs sm:text-sm transition-all duration-500 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
    }`}>
      <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
      <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-2">
        <span className="text-white font-medium">
          วัน{dateTimeInfo.dayName} {dateTimeInfo.formattedDate}
        </span>
        <span className="text-gray-300 hidden lg:inline">|</span>
        <span className="text-gray-300 font-mono">{dateTimeInfo.formattedTime}</span>
      </div>
    </div>
  );
});

DateTimeDisplay.displayName = 'DateTimeDisplay';

const Navbar = ({ 
  currentPage = 'dashboard', 
  setCurrentPage = () => {}, 
  userRole = 'admin', 
  userName = 'Admin User', 
  onLogout = () => {},
  isMenuOpen = false,
  setIsMenuOpen = () => {}
}) => {
  const [openSections, setOpenSections] = useState({});
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // แก้ไข: ปรับเมนูให้ตรงตามขอบเขตของโครงงาน
  const menusByRole = useMemo(() => ({
    'admin': {
      title: 'ผู้บริหาร/ผู้ดูแลระบบ',
      sections: [
        {
          title: 'จัดการบุคลากร',
          items: [
            { id: 'add-user', icon: UserPlus, text: 'เพิ่มบุคลากร' },
            { id: 'manage-users', icon: Edit, text: 'แก้ไขบุคลากร' }
          ]
        },
        {
          title: 'จัดการนักเรียน',
          items: [
            { id: 'add-student', icon: UserPlus, text: 'เพิ่มนักเรียน' },
            { id: 'manage-students', icon: GraduationCap, text: 'แก้ไขนักเรียน' },
            { id: 'search-students', icon: Search, text: 'ค้นหานักเรียน' }
          ]
        },
        {
          title: 'คะแนนพฤติกรรม',
          items: [
            { id: 'behavior-scores', icon: BookOpen, text: 'จัดการคะแนนพฤติกรรม' }
          ]
        },
        {
          title: 'รายงานและสถิติ',
          items: [
            { id: 'attendance-report', icon: BarChart3, text: 'รายงานการเข้า-ออก' },
            { id: 'behavior-report', icon: FileText, text: 'รายงานคะแนนพฤติกรรม' }
          ]
        },
        {
          title: 'จัดการระบบ',
          items: [
            { id: 'student-status', icon: AlertCircle, text: 'สถานะนักเรียน' },
            { id: 'year-update', icon: Calendar, text: 'ปรับปรุงปีการศึกษา' }
          ]
        }
      ]
    },
    'discipline_teacher': {
      title: 'ครูฝ่ายปกครอง',
      sections: [
        {
          title: 'จัดการนักเรียน',
          items: [
            { id: 'add-student', icon: UserPlus, text: 'เพิ่มนักเรียน' },
            { id: 'manage-students', icon: GraduationCap, text: 'แก้ไขนักเรียน' },
            { id: 'search-students', icon: Search, text: 'ค้นหานักเรียน' }
          ]
        },
        {
          title: 'การเข้า-ออกโรงเรียน',
          items: [
            { id: 'attendance-check', icon: Clock, text: 'ตรวจสอบการเข้า-ออก' }
          ]
        },
        {
          title: 'คะแนนพฤติกรรม',
          items: [
            { id: 'behavior-scores', icon: BookOpen, text: 'จัดการคะแนนพฤติกรรม' }
          ]
        },
        {
          title: 'รายงานและสถิติ',
          items: [
            { id: 'attendance-report', icon: BarChart3, text: 'รายงานการเข้า-ออก' },
            { id: 'behavior-report', icon: FileText, text: 'รายงานพฤติกรรม' },
            { id: 'late-absent-stats', icon: AlertCircle, text: 'สถิติมาสาย-ขาด' }
          ]
        },
        {
          title: 'จัดการสถานะ',
          items: [
            { id: 'student-status', icon: AlertCircle, text: 'สถานะนักเรียน' }
          ]
        }
      ]
    },
    'homeroom_teacher': {
      title: 'ครูประจำชั้น',
      sections: [
        {
          title: 'นักเรียนในชั้น',
          items: [
            { id: 'my-students', icon: GraduationCap, text: 'ข้อมูลนักเรียนในชั้น' },
            { id: 'search-students', icon: Search, text: 'ค้นหานักเรียน' }
          ]
        },
        
        {
          title: 'การเข้าเรียนและพฤติกรรม',
          items: [
            { id: 'class-attendance', icon: Clock, text: 'ตรวจสอบการเข้า-ออก' },
            { id: 'class-behavior', icon: BookOpen, text: 'คะแนนพฤติกรรมในชั้น' }
          ]
        },
        {
          title: 'รายงาน',
          items: [
            { id: 'class-summary', icon: FileText, text: 'รายงานสรุปของห้องเรียน' }
          ]
        },
        {
          title: 'จัดการสถานะ',
          items: [
            { id: 'student-status', icon: AlertCircle, text: 'สถานะนักเรียน' }
          ]
        }
      ]
    },
    'duty_teacher': {
      title: 'ครูเวรประจำวัน',
      sections: [
        {
          title: 'ตรวจสอบประจำวัน',
          items: [
            { id: 'daily-check', icon: Clock, text: 'รายชื่อมาสาย-ขาด' },
            { id: 'search-students', icon: Search, text: 'ค้นหานักเรียน' }
          ]
        },
        {
          title: 'แก้ไขข้อมูล',
          items: [
            { id: 'fix-attendance', icon: Edit, text: 'แก้ไขข้อมูลการเข้า-ออก' }
          ]
        },
        {
          title: 'รายงานปัญหา',
          items: [
            { id: 'report-issues', icon: AlertTriangle, text: 'รายงานปัญหาระบบ' }
          ]
        }
      ]
    },
    'student': {
      title: 'นักเรียน',
      sections: [
        {
          title: 'ข้อมูลส่วนตัว',
          items: [
            { id: 'my-profile', icon: Users, text: 'ข้อมูลส่วนตัว' },
           
          ]
        },
        {
          title: 'ประวัติ',
          items: [
            { id: 'my-attendancepp', icon: Clock, text: 'ประวัติเข้า-ออกโรงเรียน' },
          ]
        },
        {
          title: 'คะแนนพฤติกรรม',
          items: [
            { id: 'my-behavior', icon: BookOpen, text: 'คะแนนพฤติกรรม' }
          ]
        },
        
      ]
    }
  }), []);

  const currentMenu = useMemo(() => 
    menusByRole[userRole] || menusByRole['admin'], 
    [menusByRole, userRole]
  );

  // แก้ไข: ใช้ useCallback สำหรับ event handlers
  const checkMobile = useCallback(() => {
    setIsMobile(window.innerWidth < 1024);
  }, []);

  const handleClickOutside = useCallback((event) => {
    if (!isMobile || !isMenuOpen) return; 
    
    if (
      menuRef.current &&
      !menuRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      setIsMenuOpen(false);
    }
  }, [isMobile, isMenuOpen, setIsMenuOpen]);

  const handleEscape = useCallback((event) => {
    if (event.key === 'Escape') {
      if (showLogoutModal) {
        setShowLogoutModal(false);
      } else if (isMenuOpen) {
        setIsMenuOpen(false);
      }
    }
  }, [setIsMenuOpen, isMenuOpen, showLogoutModal]);

  const handleMenuItemClick = useCallback((itemId) => {
    if (typeof setCurrentPage === 'function') {
      setCurrentPage(itemId);
    }
    if (isMobile && typeof setIsMenuOpen === 'function') {
      setIsMenuOpen(false);
    }
  }, [setCurrentPage, isMobile, setIsMenuOpen]);

  const handleLogoutConfirm = useCallback(() => {
    setShowLogoutModal(false);
    if (typeof setIsMenuOpen === 'function') {
      setIsMenuOpen(false);
    }
    if (typeof onLogout === 'function') {
      onLogout();
    }
  }, [setIsMenuOpen, onLogout]);

  const handleToggleMenu = useCallback(() => {
    if (typeof setIsMenuOpen === 'function') {
      setIsMenuOpen(!isMenuOpen);
    }
  }, [setIsMenuOpen, isMenuOpen]);

  const toggleSection = useCallback((index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }, []);

  // Check if device is mobile
  useEffect(() => {
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [checkMobile]);

  // Handle clicks outside menu (mobile only)
  useEffect(() => {
    if (isMobile && isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMobile, isMenuOpen, handleClickOutside]);

  // Handle escape key
  useEffect(() => {
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [handleEscape]);

  // Handle body overflow (mobile only) - แก้ไข: ปรับปรุงการ restore overflow
  useEffect(() => {
    if (isMenuOpen && isMobile) {
      // Store original overflow value
      const originalOverflow = document.body.style.overflow || '';
      document.body.style.overflow = 'hidden'; 
      
      return () => {
        document.body.style.overflow = originalOverflow || 'auto';
      };
    }
  }, [isMenuOpen, isMobile]);

  // Initialize open sections on mount
  useEffect(() => {
    const initialSections = {};
    currentMenu.sections.forEach((_, index) => {
      initialSections[index] = true;
    });
    setOpenSections(initialSections);
  }, [currentMenu.sections]);

  const renderMenuSection = useCallback((section, index) => {
    const isOpen = openSections[index] ?? true;

    return (
      <div key={index} className="mb-4">
        <div
          className="flex items-center justify-between text-xs text-gray-400 uppercase mb-2 py-1 cursor-pointer hover:text-gray-200 transition-colors duration-200 select-none"
          onClick={() => toggleSection(index)}
        >
          <span className="font-medium">{section.title}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
        <div
          className={`space-y-1 transition-all duration-300 overflow-hidden ${
            !isOpen ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
          }`}
        >
          {section.items.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                className={`w-full flex items-center p-3 rounded-lg transition-all duration-200 text-left ${
                  isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-white hover:bg-slate-600'
                }`}
                onClick={() => handleMenuItemClick(item.id)}
              >
                <Icon className="w-4 h-4 mr-3 flex-shrink-0" />
                <span className="font-medium text-sm">{item.text}</span>
                {isActive && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }, [openSections, currentPage, toggleSection, handleMenuItemClick]);

  return (
    <>
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-lg z-50">
        <div className="px-2 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* Left section */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                ref={buttonRef}
                onClick={handleToggleMenu}
                className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                aria-label="เปิด/ปิดเมนู"
              >
                {isMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
              
              <div className="flex items-center space-x-2 sm:space-x-3">
                <School className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                <h1 className="text-base sm:text-lg font-bold">One Card Smart School V.2 </h1>
              </div>
            </div>

            {/* Center section - Date Time */}
            <div className="hidden md:flex flex-1 justify-center">
              <DateTimeDisplay />
            </div>

            {/* Right section */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-slate-700 font-bold text-sm">
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <div className="hidden sm:block text-white text-sm">
                <p className="font-medium">{userName || 'ผู้ใช้'}</p>
                <p className="text-xs text-gray-300">{currentMenu.title}</p>
              </div>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="hidden sm:flex items-center justify-center p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200"
                title="ออกจากระบบ"
              >
                <LogOut className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      {isMobile && isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Side Menu Panel */}
      <div
        ref={menuRef}
        className={`fixed left-0 top-0 h-full w-80 bg-gradient-to-b from-slate-700 to-slate-800 shadow-2xl transform transition-transform duration-300 overflow-hidden z-30 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Menu Content */}
          <div className="flex-1 min-h-0 pt-20">
            <div className="h-full overflow-y-auto overflow-x-hidden px-4 pb-20">
              <div className="py-2">
                {currentMenu.sections.map((section, index) => renderMenuSection(section, index))}
              </div>
            </div>
          </div>

          {/* Logout Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-600 bg-slate-800">
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center text-sm"
            >
              <LogOut className="w-4 h-4 mr-2" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>

      {/* Logout Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogoutModal(false)}
      />
    </>
  );
};

export default Navbar;