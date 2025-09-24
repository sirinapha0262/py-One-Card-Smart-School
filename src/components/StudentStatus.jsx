import React, { useState, useEffect, useMemo } from 'react';
import { Search, UserCheck, UserX, Clock, ArrowRightCircle, AlertCircle, WifiOff } from 'lucide-react';

const StudentStatus = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem('access');
                if (!token) {
                    throw new Error('ไม่พบ Token สำหรับการยืนยันตัวตน');
                }

                const response = await fetch('http://127.0.0.1:8000/scanning/today-summary/', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 401) {
                    throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
                }

                if (!response.ok) {
                    throw new Error('ไม่สามารถดึงข้อมูลได้');
                }

                const data = await response.json();
                
                // รวมข้อมูลนักเรียนที่มาและไม่มาเรียน
                const presentStudents = data.present_students.map(s => ({...s, status: 'present', time: s.check_in_time}));
                const lateStudents = data.late_students.map(s => ({...s, status: 'late', time: s.check_in_time}));
                const absentStudents = data.absent_students.map(s => ({...s, status: 'absent', time: null}));
                
                setStudents([...presentStudents, ...lateStudents, ...absentStudents]);

            } catch (err) {
                console.error("Fetch error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        
        // อัปเดตเวลาทุกๆ 1 นาที
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        
        // Cleanup function
        return () => {
            clearInterval(timer);
        };
    }, []);

    const filteredStudents = useMemo(() => {
        if (!searchTerm) {
            return students;
        }
        return students.filter(student => 
            (student.first_name && student.first_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (student.last_name && student.last_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (student.student_id && student.student_id.includes(searchTerm))
        );
    }, [students, searchTerm]);

    const getStatusInfo = (status) => {
        switch(status) {
            case 'present':
                return { text: 'มาเรียน', icon: <UserCheck size={20} />, color: 'border-green-500', textColor: 'text-green-600' };
            case 'late':
                return { text: 'มาสาย', icon: <Clock size={20} />, color: 'border-yellow-500', textColor: 'text-yellow-600' };
            case 'absent':
                return { text: 'ขาดเรียน', icon: <UserX size={20} />, color: 'border-red-500', textColor: 'text-red-600' };
            default:
                return { text: 'ไม่ทราบสถานะ', icon: <AlertCircle size={20} />, color: 'border-gray-400', textColor: 'text-gray-500' };
        }
    };
    
    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">กำลังโหลดข้อมูลสถานะนักเรียน...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="text-center text-red-600 bg-white p-8 rounded-lg shadow-md">
                    <WifiOff className="w-16 h-16 mx-auto mb-4 text-red-400" />
                    <h2 className="text-xl font-bold mb-2">เกิดข้อผิดพลาด</h2>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header and Search */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-8 sticky top-4 z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">สถานะนักเรียนวันนี้</h1>
                            <p className="text-gray-500">
                                ข้อมูลล่าสุดเมื่อ: {currentTime.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                            </p>
                        </div>
                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                                type="text"
                                placeholder="ค้นหา (ชื่อ, นามสกุล, รหัสนักเรียน)"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Student Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {filteredStudents.map(student => {
                        const statusInfo = getStatusInfo(student.status);
                        return (
                            <div key={student.id} className={`bg-white rounded-lg shadow-sm border-l-4 ${statusInfo.color} overflow-hidden transform hover:-translate-y-1 transition-transform duration-200`}>
                                <div className="p-5">
                                    <div className="flex items-center gap-4 mb-4">
                                        <img 
                                            src={student.image_url || `https://ui-avatars.com/api/?name=${student.first_name}+${student.last_name}&background=random`} 
                                            alt={`${student.first_name} ${student.last_name}`}
                                            className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                                        />
                                        <div>
                                            <h3 className="font-bold text-gray-800 leading-tight">{`${student.first_name} ${student.last_name}`}</h3>
                                            <p className="text-sm text-gray-500">{student.student_id}</p>
                                        </div>
                                    </div>
                                    <div className={`flex items-center gap-2 p-2 rounded-md bg-gray-50 ${statusInfo.textColor}`}>
                                        {statusInfo.icon}
                                        <span className="font-semibold text-sm">{statusInfo.text}</span>
                                        {student.time && (
                                            <span className="text-xs text-gray-500 ml-auto">({student.time})</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                {filteredStudents.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-500">ไม่พบข้อมูลนักเรียนที่ตรงกับการค้นหา</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentStatus;