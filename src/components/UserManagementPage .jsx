// UserManagementPage.jsx
import React, { useState, useEffect } from 'react';
import { 
  Users, Edit, Trash2, Search, UserCheck, AlertTriangle, 
  CheckCircle, X,Save,User,Key,FileText,Eye,ChevronLeft,ChevronRight,EyeOff,
  Download, Filter, RefreshCw
} from 'lucide-react';
import './../App.css';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [currentUserId, setCurrentUserId] = useState(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    role: ''
  });
  
  // Modal states
  const [editModal, setEditModal] = useState({ show: false, user: null });
  const [deleteModal, setDeleteModal] = useState({ show: false, user: null });
  const [viewModal, setViewModal] = useState({ show: false, user: null });
  
  // Show password toggle
  const [showPassword, setShowPassword] = useState(false);
  
  // Edit form data
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    password: ''
  });

  const roleOptions = [
    { value: 'admin', label: 'ผู้ดูแลระบบ' },
    { value: 'discipline_teacher', label: 'ครูฝ่ายปกครอง' },
    { value: 'homeroom_teacher', label: 'ครูประจำชั้น' },
    { value: 'duty_teacher', label: 'ครูเวรประจำวัน' },
  ];

  // Function to show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  };

  // Get current user ID from localStorage
  useEffect(() => {
    const userId = localStorage.getItem('user_id');
    if (userId) {
      setCurrentUserId(parseInt(userId));
    }
  }, []);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Build query parameters
      const queryParams = new URLSearchParams();
      if (filters.role) queryParams.append('role', filters.role);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/users/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(Array.isArray(data) ? data : []);
      } else if (response.status === 401) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
      } else {
        const errorText = await response.text();
        console.error('Error fetching users:', errorText);
        showNotification('error', 'ไม่สามารถดึงข้อมูลผู้ใช้ได้');
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filters, searchTerm]);

  // Export CSV function
  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('access');
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // Build query parameters for export
      const queryParams = new URLSearchParams();
      if (filters.role) queryParams.append('role', filters.role);
      if (searchTerm) queryParams.append('search', searchTerm);

      const url = `http://127.0.0.1:8000/users/export/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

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
        a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
      } else {
        // Fallback: สร้าง CSV จากข้อมูลที่มี
        exportToCSV(filteredUsers);
      }
    } catch (error) {
      console.error('Export error:', error);
      // Fallback: สร้าง CSV จากข้อมูลที่มี
      exportToCSV(filteredUsers);
    }
  };

  // Fallback CSV export function
  const exportToCSV = (data) => {
    const headers = [
      'ID',
      'ชื่อ',
      'นามสกุล', 
      'Username',
      'ตำแหน่ง',
      'สถานะ',
      'วันที่สร้าง'
    ];

    const csvContent = [
      '\ufeff' + headers.join(','), // BOM for UTF-8
      ...data.map(user => [
        user.id || '',
        user.first_name || '',
        user.last_name || '',
        user.username || '',
        getRoleLabel(user.role),
        'ใช้งานได้',
        user.date_joined ? new Date(user.date_joined).toLocaleDateString('th-TH') : ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('success', 'ส่งออกข้อมูลสำเร็จ');
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      role: ''
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Filter users based on search term and filters
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || (
      user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const matchesRole = !filters.role || user.role === filters.role;

    return matchesSearch && matchesRole;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  // Open view modal
  const openViewModal = (user) => {
    setViewModal({ show: true, user });
  };

  // Close view modal
  const closeViewModal = () => {
    setViewModal({ show: false, user: null });
  };

  // Open edit modal
  const openEditModal = (user) => {
    if (!user) {
      showNotification('error', 'ไม่พบข้อมูลผู้ใช้');
      return;
    }
    
    setEditForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      username: user.username || '',
      password: ''
    });
    setShowPassword(false);
    setEditModal({ show: true, user });
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ show: false, user: null });
    setEditForm({ first_name: '', last_name: '', username: '', password: '' });
    setShowPassword(false);
  };

  // Handle edit form change
  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit edit form
  const handleEditSubmit = async () => {
    // Validation
    if (!editForm.first_name.trim() || !editForm.last_name.trim() || !editForm.username.trim()) {
      showNotification('error', 'กรุณากรอกชื่อ นามสกุล และ Username');
      return;
    }

    // ตรวจสอบ username ซ้ำ (ยกเว้นตัวเอง)
    const existingUser = users.find(u => 
      u.username === editForm.username.trim() && u.id !== editModal.user.id
    );
    if (existingUser) {
      showNotification('error', 'Username นี้มีผู้ใช้แล้ว');
      return;
    }

    try {
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      // เตรียมข้อมูลส่ง
      const updateData = {
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        username: editForm.username.trim()
      };
      
      // ถ้ามีการกรอก password ใหม่ ให้ส่งไปด้วย
      if (editForm.password && editForm.password.trim() !== '') {
        updateData.password = editForm.password.trim();
      }

      const response = await fetch(`http://127.0.0.1:8000/users/${editModal.user.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        
        // อัพเดทข้อมูลใน state
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === editModal.user.id ? updatedUser : user
          )
        );
        
        // ถ้าแก้ไขข้อมูลตัวเอง ให้อัพเดท localStorage ด้วย
        if (editModal.user.id === currentUserId) {
          localStorage.setItem('first_name', updatedUser.first_name || '');
          localStorage.setItem('last_name', updatedUser.last_name || '');
          localStorage.setItem('username', updatedUser.username || '');
        }
        
        showNotification('success', 'แก้ไขข้อมูลผู้ใช้สำเร็จ!');
        closeEditModal();
        await fetchUsers();
        
      } else {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 401) {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        } else if (response.status === 403) {
          showNotification('error', 'คุณไม่มีสิทธิ์ในการแก้ไขผู้ใช้');
        } else if (response.status === 400) {
          // Handle validation errors
          let errorMessage = 'ข้อมูลที่กรอกไม่ถูกต้อง';
          if (errorData.username) {
            errorMessage = 'Username นี้มีผู้ใช้แล้ว';
          } else if (errorData.non_field_errors) {
            errorMessage = errorData.non_field_errors.join(', ');
          } else if (errorData.detail) {
            errorMessage = errorData.detail;
          }
          showNotification('error', errorMessage);
        } else {
          showNotification('error', `ไม่สามารถแก้ไขข้อมูลได้ (${response.status})`);
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล');
    }
  };

  // Open delete modal
  const openDeleteModal = (user) => {
    // ป้องกันการลบตัวเอง
    if (user.id === currentUserId) {
      showNotification('error', 'ไม่สามารถลบบัญชีของตัวเองได้');
      return;
    }
    setDeleteModal({ show: true, user });
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ show: false, user: null });
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    try {
      const token = localStorage.getItem('access');
      
      if (!token) {
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/users/${deleteModal.user.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok || response.status === 204) {
        setUsers(prevUsers => prevUsers.filter(user => user.id !== deleteModal.user.id));
        showNotification('success', 'ลบผู้ใช้สำเร็จ!');
        closeDeleteModal();
        await fetchUsers();
        
      } else if (response.status === 401) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        showNotification('error', 'กรุณาเข้าสู่ระบบใหม่');
      } else if (response.status === 403) {
        showNotification('error', 'คุณไม่มีสิทธิ์ในการลบผู้ใช้');
      } else {
        const errorData = await response.json().catch(() => ({}));
        showNotification('error', errorData.detail || 'ไม่สามารถลบผู้ใช้ได้');
      }
    } catch (error) {
      console.error('Network error:', error);
      showNotification('error', 'เกิดข้อผิดพลาดในการลบผู้ใช้');
    }
  };

  // Get role label
  const getRoleLabel = (role) => {
    const roleOption = roleOptions.find(option => option.value === role);
    return roleOption ? roleOption.label : role;
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-orange-500 text-white py-4 px-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Edit size={24} />
                จัดการผู้ใช้งานระบบ
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-orange-100">
                  ทั้งหมด {filteredUsers.length} คน
                </span>
                <button
                  onClick={fetchUsers}
                  className="p-2 hover:bg-orange-600 rounded transition-colors"
                  title="รีเฟรช"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Search and Filters Section */}
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ค้นหาด้วยชื่อ นามสกุล หรือ username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Role Filter */}
                <div>
                  <select
                    value={filters.role}
                    onChange={(e) => handleFilterChange('role', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  >
                    <option value="">ทุกตำแหน่ง</option>
                    {roleOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Clear Filters Button */}
                <div>
                  <button
                    onClick={clearFilters}
                    className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <Filter size={16} />
                    ล้างตัวกรอง
                  </button>
                </div>

                {/* Export CSV Button */}
                <div>
                  <button
                    onClick={handleExportCSV}
                    className="w-full px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center justify-center gap-2"
                  >
                    <Download size={16} />
                    ส่งออก CSV
                  </button>
                </div>
              </div>

              {/* Active Filters Display */}
              {(filters.role || searchTerm) && (
                <div className="flex flex-wrap gap-2 p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-blue-700">ตัวกรองที่ใช้:</span>
                  {searchTerm && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ค้นหา: "{searchTerm}"
                    </span>
                  )}
                  {filters.role && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      ตำแหน่ง: {getRoleLabel(filters.role)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Users Table */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                <span className="ml-2">กำลังโหลดข้อมูล...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ผู้ใช้งาน
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ตำแหน่ง
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        การจัดการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentUsers.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                          {searchTerm || filters.role ? 'ไม่พบผู้ใช้ที่ตรงกับเงื่อนไข' : 'ไม่มีข้อมูลผู้ใช้'}
                        </td>
                      </tr>
                    ) : (
                      currentUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                  <User className="h-5 w-5 text-orange-600" />
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.first_name} {user.last_name}
                                  {user.id === currentUserId && (
                                    <span className="ml-2 text-xs text-blue-600">(คุณ)</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.username}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              user.role === 'admin' 
                                ? 'bg-red-100 text-red-800'
                                : user.role === 'discipline_teacher'
                                ? 'bg-blue-100 text-blue-800'
                                : user.role === 'homeroom_teacher'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {getRoleLabel(user.role)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => openViewModal(user)}
                                className="text-green-600 hover:text-green-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-green-50"
                              >
                                <Eye size={14} />
                                ดู
                              </button>
                              <button
                                onClick={() => openEditModal(user)}
                                className="text-blue-600 hover:text-blue-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
                              >
                                <Edit size={14} />
                                แก้ไข
                              </button>
                              <button
                                onClick={() => openDeleteModal(user)}
                                disabled={user.id === currentUserId}
                                className={`flex items-center gap-1 px-2 py-1 rounded ${
                                  user.id === currentUserId
                                    ? 'text-gray-400 cursor-not-allowed'
                                    : 'text-red-600 hover:text-red-900 hover:bg-red-50'
                                }`}
                                title={user.id === currentUserId ? 'ไม่สามารถลบบัญชีของตัวเองได้' : 'ลบผู้ใช้'}
                              >
                                <Trash2 size={14} />
                                ลบ
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {filteredUsers.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-700">
                  แสดง {startIndex + 1} ถึง {Math.min(endIndex, filteredUsers.length)} จาก {filteredUsers.length} รายการ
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
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
                    ))}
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
        </div>
      </div>

      {/* View Modal */}
      {viewModal.show && viewModal.user && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">ข้อมูลผู้ใช้งาน</h3>
              <button
                onClick={closeViewModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-center mb-4">
                <div className="h-20 w-20 rounded-full bg-orange-100 flex items-center justify-center">
                  <User className="h-10 w-10 text-orange-600" />
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ชื่อ:</span>
                  <span className="text-gray-900">{viewModal.user.first_name}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">นามสกุล:</span>
                  <span className="text-gray-900">{viewModal.user.last_name}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">Username:</span>
                  <span className="text-gray-900 font-mono">{viewModal.user.username}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">ตำแหน่ง:</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    viewModal.user.role === 'admin' 
                      ? 'bg-red-100 text-red-800'
                      : viewModal.user.role === 'discipline_teacher'
                      ? 'bg-blue-100 text-blue-800'
                      : viewModal.user.role === 'homeroom_teacher'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {getRoleLabel(viewModal.user.role)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium text-gray-600">สถานะ:</span>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    ใช้งานได้
                  </span>
                </div>

                {viewModal.user.id === currentUserId && (
                  <div className="mt-2 p-2 bg-blue-50 rounded">
                    <p className="text-xs text-blue-600">บัญชีนี้คือบัญชีของคุณ</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex justify-end mt-6">
              <button
                onClick={closeViewModal}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.show && editModal.user && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                แก้ไขข้อมูลผู้ใช้ 
                {editModal.user.id === currentUserId && (
                  <span className="text-sm text-blue-600 ml-2">(บัญชีของคุณ)</span>
                )}
              </h3>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อ *</label>
                <input
                  type="text"
                  name="first_name"
                  value={editForm.first_name}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  placeholder="กรอกชื่อ"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">นามสกุล *</label>
                <input
                  type="text"
                  name="last_name"
                  value={editForm.last_name}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  placeholder="กรอกนามสกุล"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Username *</label>
                <input
                  type="text"
                  name="username"
                  value={editForm.username}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                  placeholder="กรอก Username"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  รหัสผ่านใหม่ <span className="text-gray-400 font-normal">(เว้นว่างไว้หากไม่ต้องการเปลี่ยน)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={editForm.password}
                    onChange={handleEditFormChange}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded focus:outline-none focus:border-orange-400"
                    placeholder="กรอกรหัสผ่านใหม่"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-sm text-gray-600 mb-2">ข้อมูลที่ไม่สามารถแก้ไขได้:</p>
                <div className="space-y-1 text-xs">
                  <p><span className="font-medium">ตำแหน่ง:</span> {getRoleLabel(editModal.user.role)}</p>
                </div>
              </div>
              
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-sm text-blue-800">
                  <strong>หมายเหตุ:</strong> สามารถแก้ไขชื่อ นามสกุล Username และรหัสผ่านได้
                </p>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleEditSubmit}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-2"
              >
                <Save size={16} />
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && deleteModal.user && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">ยืนยันการลบ</h3>
              <button
                onClick={closeDeleteModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="text-red-500" size={24} />
                <p className="text-gray-700">
                  คุณต้องการลบผู้ใช้งานนี้หรือไม่?
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="font-medium">
                  {deleteModal.user.first_name} {deleteModal.user.last_name}
                </p>
                <p className="text-sm text-gray-600">
                  Username: {deleteModal.user.username}
                </p>
                <p className="text-sm text-gray-600">
                  ตำแหน่ง: {getRoleLabel(deleteModal.user.role)}
                </p>
              </div>
              <p className="text-red-600 text-sm mt-2">
                การกระทำนี้ไม่สามารถยกเลิกได้
              </p>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDeleteUser}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 flex items-center gap-2"
              >
                <Trash2 size={16} />
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}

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

export default UserManagementPage;