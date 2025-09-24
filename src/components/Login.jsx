// Login.jsx - แก้ไขแล้ว
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { School } from "lucide-react";
import './../App.css';

const Login = () => {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState("");
  const [showError, setShowError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [mounted, setMounted] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  const [username, setUsername] = useState(""); // Added state for username
  const [password, setPassword] = useState(""); // Added state for password

  // Animation states
  useEffect(() => {
    setMounted(true);
    setTimeout(() => setFormVisible(true), 200);
  }, []);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // แก้ไข URL ให้ถูกต้องตาม urls.py ของคุณ
      const res = await fetch("http://127.0.0.1:8000/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");

      const result = await res.json();

      // Debug: แสดงข้อมูลที่ได้รับจาก backend
      console.log("=== DEBUG: Data received from backend ===");
      console.log(result);
      console.log("========================================");

      // เก็บข้อมูลพื้นฐานใน localStorage
      localStorage.setItem("access", result.access);
      localStorage.setItem("refresh", result.refresh);
      localStorage.setItem("role", result.role);
      localStorage.setItem("username", data.username); // ใช้จากฟอร์ม
      localStorage.setItem("user_id", result.user_id || "");
      localStorage.setItem("first_name", result.first_name || "");
      localStorage.setItem("last_name", result.last_name || "");

      // เก็บข้อมูลเฉพาะของนักเรียน (ถ้ามี)
      if (result.role === 'student') {
        localStorage.setItem('student_id', result.student_id || '');
        localStorage.setItem('rfid_code', result.rfid_code || '');
        localStorage.setItem('class_name', result.class_name || '');
        localStorage.setItem('room', result.room || '');
        
        // เก็บข้อมูลครูประจำชั้น (ถ้ามี)
        if (result.homeroom_teacher) {
          localStorage.setItem('homeroom_teacher', result.homeroom_teacher);
        }

        console.log("=== DEBUG: Student data stored ===");
        console.log("student_id:", result.student_id);
        console.log("rfid_code:", result.rfid_code);
        console.log("class_name:", result.class_name);
        console.log("room:", result.room);
        console.log("==================================");
      }

      // ตั้งค่าข้อความแจ้งเตือนเมื่อเข้าสู่ระบบสำเร็จ
      setSuccessMessage("เข้าสู่ระบบสำเร็จ!");

      // รอสักครู่ก่อน redirect เพื่อให้เห็น success message
      setTimeout(() => {
        // นำทางไปหน้าที่เหมาะสมตาม role
        switch (result.role) {
          case "admin":
            navigate("/admin");
            break;
          case "discipline_teacher":
            navigate("/discipline_teacher");
            break;
          case "homeroom_teacher":
            navigate("/homeroom_teacher");
            break;
          case "duty_teacher":
            navigate("/duty_teacher");
            break;
          case "student":
            navigate("/student");
            break;
          default:
            navigate("/");
        }
      }, 1500);
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg(err.message);
      setShowError(true);
      setTimeout(() => setShowError(false), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit(onSubmit)();
    }
  };

  const inputFieldStyle = "w-full px-4 py-3 rounded-lg bg-slate-700/50 backdrop-blur-sm border border-slate-500/50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all duration-300 focus:scale-105 focus:bg-slate-700/70";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>

      {/* Error Notification */}
      <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 bg-red-600 text-white rounded-lg text-center w-4/5 max-w-md shadow-lg z-50 transition-all duration-500 ${
        showError 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 -translate-y-full pointer-events-none'
      }`} style={{
        animation: showError ? 'shake 0.5s ease-in-out' : 'none'
      }}>
        <div className="flex items-center justify-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {errorMsg}
        </div>
      </div>

      {/* Success Notification */}
      <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 bg-green-500 text-white rounded-lg text-center w-4/5 max-w-md shadow-lg z-50 transition-all duration-500 ${
        successMessage 
          ? 'opacity-100 translate-y-0 animate-bounce' 
          : 'opacity-0 -translate-y-full pointer-events-none'
      }`}>
        <div className="flex items-center justify-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          {successMessage}
        </div>
      </div>

      {/* Main Login Container */}
      <div className={`relative transform transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}>
        <div className="bg-slate-800/80 backdrop-blur-lg shadow-2xl rounded-3xl border border-slate-600/50 w-full max-w-md p-8 relative overflow-hidden">
          
          
          <div className={`flex flex-col items-center mb-8 transform transition-all duration-800 delay-300 ${formVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="relative">
              <School className="w-14 h-14 text-yellow-600 mb-3 animate-pulse" />
              <div className="absolute inset-0 w-14 h-14 bg-yellow-400/20 rounded-full blur-xl animate-ping"></div>
            </div>
            <h2 className="text-2xl font-bold text-white text-center bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              ระบบ One Card Smart School V.2
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className={`transform transition-all duration-600 ${formVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`} style={{transitionDelay: '500ms'}}>
              <label className="block text-sm font-medium text-gray-300 mb-2">ชื่อผู้ใช้</label>
              <div className="relative group">
                <input
                  {...register('username')}
                  type="text"
                  placeholder="กรุณากรอกชื่อผู้ใช้"
                  className={inputFieldStyle}
                  required
                  disabled={isLoading}
                />
                
              </div>
            </div>

            <div className={`transform transition-all duration-600 ${formVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`} style={{transitionDelay: '700ms'}}>
              <label className="block text-sm font-medium text-gray-300 mb-2">รหัสผ่าน</label>
              <div className="relative group">
                <input
                  {...register('password')}
                  type={showPassword ? "text" : "password"}
                  placeholder="กรุณากรอกรหัสผ่าน"
                  className={inputFieldStyle}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-4 transform -translate-y-1/2 text-yellow-400 hover:text-yellow-300 transition-all duration-300 hover:scale-110"
                  disabled={isLoading}
                >
                  <div className={`transition-transform duration-300 ${showPassword ? 'rotate-180' : 'rotate-0'}`}>
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </div>
                </button>
              </div>
            </div>

            <div className={`transform transition-all duration-600 ${formVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{transitionDelay: '900ms'}}>
              <button 
                type="submit"
                className={`w-full py-4 rounded-lg font-bold transition-all duration-300 relative overflow-hidden group ${
                  isLoading 
                    ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-slate-800 hover:shadow-2xl transform hover:scale-105 active:scale-95'
                }`}
                disabled={isLoading}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-3 border-gray-300 border-t-transparent rounded-full animate-spin mr-3"></div>
                      <span className="animate-pulse">กำลังเข้าสู่ระบบ...</span>
                    </div>
                  ) : (
                    <span className="group-hover:tracking-wider transition-all duration-300">เข้าสู่ระบบ</span>
                  )}
                </div>
              </button>
            </div>
          </form>

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-slate-800/50 backdrop-blur-sm rounded-3xl flex items-center justify-center z-20">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-white animate-pulse">กำลังประมวลผล...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          25% { transform: translateX(-50%) translateX(-5px) translateY(0); }
          75% { transform: translateX(-50%) translateX(5px) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Login;