import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const role = localStorage.getItem('role'); // ดึงบทบาทจาก localStorage

  // ตรวจสอบว่า role ของผู้ใช้ตรงกับที่อนุญาตหรือไม่
  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/" />; // ถ้าไม่ตรง จะเปลี่ยนเส้นทางไปยังหน้า Login
  }

  return children; // ถ้าผู้ใช้มีบทบาทที่อนุญาต ให้แสดง children (Navbar หรือ หน้าอื่นๆ)
};

export default ProtectedRoute;
