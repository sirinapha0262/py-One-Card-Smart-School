import React, { useState, useRef, useEffect } from 'react';
import { Camera, Scan, User, Clock, CheckCircle, XCircle, AlertCircle, Wifi, WifiOff, Calendar, CalendarX } from 'lucide-react';

const AutoRFIDScanningPage = () => {
  const [scanData, setScanData] = useState({
    rfidCardId: '',
    scanType: 'auto',
    deviceName: 'RFID_MAIN_001'
  });
  
  const [scanResult, setScanResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState('online');
  const [studentData, setStudentData] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [capturedImage, setCapturedImage] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [scanningMode, setScanningMode] = useState('inactive');
  const [countdown, setCountdown] = useState(0);
  const [isHoliday, setIsHoliday] = useState(false);
  const [holidayInfo, setHolidayInfo] = useState(null);
  const [isRFIDReaderActive, setIsRFIDReaderActive] = useState(false);
  const [rfidBuffer, setRfidBuffer] = useState('');
  const [lastKeyTime, setLastKeyTime] = useState(0);
  const [manualRFID, setManualRFID] = useState(''); // For manual RFID entry
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const manualInputRef = useRef(null);
  
  const API_BASE = 'http://127.0.0.1:8000';

  // Helper functions
  const getThaiHolidays = (year) => {
    const holidays = [
      { date: `${year}-01-01`, name: 'วันขึ้นปีใหม่', type: 'national' },
      { date: `${year}-04-06`, name: 'วันจักรี', type: 'national' },
      { date: `${year}-04-13`, name: 'วันสงกรานต์', type: 'national' },
      { date: `${year}-04-14`, name: 'วันสงกรานต์', type: 'national' },
      { date: `${year}-04-15`, name: 'วันสงกรานต์', type: 'national' },
      { date: `${year}-05-01`, name: 'วันแรงงาน', type: 'national' },
      { date: `${year}-05-04`, name: 'วันฉัตรมงคล', type: 'national' },
      { date: `${year}-07-28`, name: 'วันเฉลิมพระชนมพรรษา ร.10', type: 'national' },
      { date: `${year}-08-12`, name: 'วันเฉลิมพระชนมพรรษา สมเด็จพระนางเจ้าฯ', type: 'national' },
      { date: `${year}-10-13`, name: 'วันคล้ายวันสวรรคต ร.9', type: 'national' },
      { date: `${year}-10-23`, name: 'วันปิยมหาราช', type: 'national' },
      { date: `${year}-12-05`, name: 'วันคล้ายวันพระบาทสมเด็จพระบรมชนกาธิเบศร มหาภูมิพลอดุลยเดชมหาราช บรมนาถบพิตร', type: 'national' },
      { date: `${year}-12-10`, name: 'วันรัฐธรรมนูญ', type: 'national' },
      { date: `${year}-12-31`, name: 'วันสิ้นปี', type: 'national' },
    ];

    if (year === 2024) {
      holidays.push(
        { date: '2024-02-24', name: 'วันมาฆบูชา', type: 'buddhist' },
        { date: '2024-05-22', name: 'วันวิสาขบูชา', type: 'buddhist' },
        { date: '2024-07-20', name: 'วันอาสาฬหบูชา', type: 'buddhist' },
        { date: '2024-07-21', name: 'วันเข้าพรรษา', type: 'buddhist' }
      );
    }
    return holidays;
  };

  const getSchoolBreaks = (year) => {
    return [
      { start: `${year}-03-15`, end: `${year}-05-15`, name: 'ปิดเทอมภาคฤดูร้อน', type: 'summer_break' },
      { start: `${year}-10-01`, end: `${year}-11-01`, name: 'ปิดเทอมกึ่งกลางปี', type: 'mid_year_break' },
    ];
  };

  const isHolidayOrWeekend = (date) => {
    const dayOfWeek = date.getDay();
    const dateStr = date.toISOString().split('T')[0];
    const year = date.getFullYear();
    
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return {
        isHoliday: true,
        type: 'weekend',
        name: dayOfWeek === 0 ? 'วันอาทิตย์' : 'วันเสาร์',
        reason: 'วันหยุดสุดสัปดาห์'
      };
    }

    const holidays = getThaiHolidays(year);
    const holiday = holidays.find(h => h.date === dateStr);
    if (holiday) {
      return {
        isHoliday: true,
        type: holiday.type,
        name: holiday.name,
        reason: 'วันหยุดนักขัตฤกษ์'
      };
    }

    const schoolBreaks = getSchoolBreaks(year);
    for (const breakPeriod of schoolBreaks) {
      const startDate = new Date(breakPeriod.start);
      const endDate = new Date(breakPeriod.end);
      if (date >= startDate && date <= endDate) {
        return {
          isHoliday: true,
          type: breakPeriod.type,
          name: breakPeriod.name,
          reason: 'วันปิดเทอม'
        };
      }
    }

    return {
      isHoliday: false,
      type: null,
      name: null,
      reason: null
    };
  };

  const getCurrentScanningMode = () => {
    const now = new Date();
    const holidayStatus = isHolidayOrWeekend(now);
    
    if (holidayStatus.isHoliday) {
      return 'holiday';
    }

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const totalMinutes = hours * 60 + minutes;

    if (totalMinutes >= 330 && totalMinutes <= 540) { // 05:30 - 09:00
      return 'check_in';
    }
    else if (totalMinutes >= 930 && totalMinutes <= 1080) { // 15:30 - 18:00
      return 'check_out';
    }
    else {
      return 'inactive';
    }
  };

  const handleRFIDKeyboardInput = (event) => {
    if (scanningMode === 'inactive' || scanningMode === 'holiday' || isProcessing) {
      return;
    }

    const currentTime = Date.now();
    const key = event.key;
    
    if (currentTime - lastKeyTime > 100) {
      setRfidBuffer('');
    }
    
    setLastKeyTime(currentTime);

    if (key === 'Enter') {
      if (rfidBuffer.length >= 8) {
        setScanData(prev => ({ ...prev, rfidCardId: rfidBuffer }));
      }
      setRfidBuffer('');
    } else if (key.length === 1 && /^[a-zA-Z0-9]$/.test(key)) {
      setRfidBuffer(prev => prev + key);
    }
  };
  
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && manualInputRef.current) {
        manualInputRef.current.focus();
    }
  }, [scanningMode, isProcessing]);

  useEffect(() => {
    initializeCamera();
    sendDeviceHeartbeat();
    
    document.addEventListener('keydown', handleRFIDKeyboardInput);
    
    const heartbeatInterval = setInterval(sendDeviceHeartbeat, 30000);
    const timeInterval = setInterval(() => {
      const newTime = new Date();
      setCurrentTime(newTime);
      
      const holidayStatus = isHolidayOrWeekend(newTime);
      setIsHoliday(holidayStatus.isHoliday);
      setHolidayInfo(holidayStatus);
      
      const newMode = getCurrentScanningMode();
      setScanningMode(newMode);
      
      setIsRFIDReaderActive(newMode !== 'inactive' && newMode !== 'holiday');
    }, 1000);
    
    const initialTime = new Date();
    const initialHolidayStatus = isHolidayOrWeekend(initialTime);
    setIsHoliday(initialHolidayStatus.isHoliday);
    setHolidayInfo(initialHolidayStatus);
    
    const initialMode = getCurrentScanningMode();
    setScanningMode(initialMode);
    setIsRFIDReaderActive(initialMode !== 'inactive' && initialMode !== 'holiday');
    
    return () => {
      document.removeEventListener('keydown', handleRFIDKeyboardInput);
      clearInterval(heartbeatInterval);
      clearInterval(timeInterval);
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (scanData.rfidCardId && scanData.rfidCardId.length >= 8 && !isProcessing && scanningMode !== 'holiday' && scanningMode !== 'inactive') {
      handleAutoScan(scanData.rfidCardId);
    }
  }, [scanData.rfidCardId, isProcessing, scanningMode]);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraActive(false);
    }
  };

  const sendDeviceHeartbeat = async () => {
    try {
      await fetch(`${API_BASE}/scanning/device-heartbeat/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          device_name: scanData.deviceName,
          status: deviceStatus,
          ip_address: '192.168.1.100',
          firmware_version: '1.0.0'
        })
      });
      setDeviceStatus('online');
    } catch (error) {
      console.error('Error sending heartbeat:', error);
      setDeviceStatus('offline');
    }
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageData);
    return imageData.split(',')[1];
  };

  const getAttendanceStatus = (scanTime, scanType) => {
    const time = new Date(scanTime);
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const totalMinutes = hours * 60 + minutes;

    if (scanType === 'check_in') {
      if (totalMinutes >= 330 && totalMinutes <= 480) { 
        return { status: 'มา', color: 'text-green-600', bgColor: 'bg-green-100' };
      } 
      else if (totalMinutes >= 481 && totalMinutes <= 540) { 
        return { status: 'มาสาย', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      } 
      else if (totalMinutes > 540) { 
        return { status: 'ขาด', color: 'text-red-600', bgColor: 'bg-red-100' };
      } 
      else {
        return { status: 'เร็วเกินไป', color: 'text-blue-600', bgColor: 'bg-blue-100' };
      }
    } else {
      if (totalMinutes >= 930 && totalMinutes <= 1080) {
        return { status: 'ออกปกติ', color: 'text-green-600', bgColor: 'bg-green-100' };
      } else {
        return { status: 'ออกนอกเวลา', color: 'text-orange-600', bgColor: 'bg-orange-100' };
      }
    }
  };

  const handleAutoScan = async (rfidCardId) => {
    if (manualInputRef.current) manualInputRef.current.blur();
    if (isProcessing) return;

    if (scanningMode === 'inactive' || scanningMode === 'holiday') {
      const message = scanningMode === 'holiday'
        ? `วันนี้เป็น${holidayInfo?.reason} (${holidayInfo?.name}) ระบบไม่เปิดให้สแกนบัตร`
        : 'ไม่อยู่ในเวลาสแกนบัตร กรุณาสแกนในเวลา 05:30-09:00 (เข้า) หรือ 15:30-18:00 (ออก)';
      setScanResult({
        success: false,
        message: message,
        error: scanningMode === 'holiday' ? 'HOLIDAY_NO_SCANNING' : 'OUTSIDE_SCANNING_HOURS'
      });
      setTimeout(resetScan, 3000);
      return;
    }

    setIsProcessing(true);
    setScanResult(null);
    setScanData(prev => ({ ...prev, rfidCardId: rfidCardId }));

    try {
      const rfidResponse = await fetch(`${API_BASE}/scanning/scan/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rfid_card_id: rfidCardId,
          scan_type: scanningMode,
          device_name: scanData.deviceName,
          device_info: 'React Auto Scanner v1.0',
          device_location: 'ทางเข้าหลัก'
        })
      });

      const rfidResult = await rfidResponse.json();
      
      if (rfidResult.success && rfidResult.student) {
        setStudentData(rfidResult.student);
        setCurrentStep(2);
        setScanResult({
          success: true,
          message: `ตรวจพบบัตร RFID: ${rfidResult.student.name}`,
          student: rfidResult.student
        });
        handleAutoFaceVerification(rfidResult.student);
      } else {
        setScanResult(rfidResult);
        setTimeout(resetScan, 3000);
        setIsProcessing(false);
      }
    } catch (error) {
      setScanResult({
        success: false,
        message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้',
        error: 'CONNECTION_ERROR'
      });
      setTimeout(resetScan, 3000);
      setIsProcessing(false);
    }
  };

  const handleAutoFaceVerification = async (student) => {
    if (!cameraActive) {
      setScanResult({
        success: false,
        message: 'กล้องไม่ทำงาน กรุณาตรวจสอบกล้อง',
        error: 'CAMERA_ERROR'
      });
      setTimeout(resetScan, 3000);
      setIsProcessing(false);
      return;
    }

    setScanResult({
      success: true,
      message: 'กำลังตรวจสอบใบหน้า...',
      student: student
    });

    try {
      const faceImageBase64 = captureImage();
      
      const response = await fetch(`${API_BASE}/scanning/verify-face/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rfid_card_id: scanData.rfidCardId,
          scan_type: scanningMode,
          student_id: student.id,
          face_image : faceImageBase64,
          device_name: scanData.deviceName,
          device_info: 'React Auto Scanner v1.0'
        })
      });

      const result = await response.json();
      
      setScanResult(result);
      
      if (result.success) {
        const newScan = {
          id: Date.now(),
          student: student,
          rfid_card_id: scanData.rfidCardId,
          scanTime: new Date().toISOString(),
          scanType: scanningMode,
          image: capturedImage,
          attendanceStatus: getAttendanceStatus(new Date(), scanningMode),
          face_confidence: result.face_confidence || null,
          device_location: 'ทางเข้าหลัก'
        };
        
        setScanHistory(prev => [newScan, ...prev.slice(0, 4)]);
        setTimeout(resetScan, 4000);
      } else {
        setTimeout(resetScan, 4000);
      }
    } catch (error) {
      setScanResult({
        success: false,
        message: 'ไม่สามารถตรวจสอบใบหน้าได้',
        error: 'FACE_VERIFICATION_ERROR'
      });
      setTimeout(resetScan, 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetScan = () => {
    setScanData(prev => ({ ...prev, rfidCardId: '' }));
    setScanResult(null);
    setCurrentStep(1);
    setStudentData(null);
    setCapturedImage(null);
    setCountdown(0);
    setManualRFID('');
    setRfidBuffer('');
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    
    if (scanningMode !== 'inactive' && scanningMode !== 'holiday' && process.env.NODE_ENV === 'development') {
      manualInputRef.current?.focus();
    }
  };

  const handleManualRFIDSubmit = (e) => {
    e.preventDefault();
    if (manualRFID.trim().length >= 8) {
      handleAutoScan(manualRFID);
    }
  };

  const getScanningModeDisplay = () => {
    switch (scanningMode) {
      case 'check_in':
        return { text: 'เข้าโรงเรียน', color: 'text-blue-600', bg: 'bg-blue-100', icon: <Scan className="w-5 h-5 animate-pulse" /> };
      case 'check_out':
        return { text: 'ออกจากโรงเรียน', color: 'text-purple-600', bg: 'bg-purple-100', icon: <Scan className="w-5 h-5 animate-pulse" /> };
      case 'holiday':
        return { text: holidayInfo?.name || 'วันหยุด', color: 'text-red-600', bg: 'bg-red-100', icon: <CalendarX className="w-5 h-5" /> };
      default:
        return { text: 'นอกเวลา', color: 'text-gray-600', bg: 'bg-gray-100', icon: <Clock className="w-5 h-5" /> };
    }
  };

  const modeDisplay = getScanningModeDisplay();

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <div className="text-center sm:text-left mb-4 sm:mb-0">
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">One Card Smart School V.2</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">ระบบ One Card Smart School V.2 ด้วยเทคโนโลยี RFID และกล้องตรวจจับ</p>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-2 md:gap-4 text-center">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm ${
                deviceStatus === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {deviceStatus === 'online' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {deviceStatus === 'online' ? 'ออนไลน์' : 'ออฟไลน์'}
              </div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm ${modeDisplay.bg} ${modeDisplay.color}`}>
                {modeDisplay.icon}
                {modeDisplay.text}
              </div>
              
              {scanningMode === 'holiday' && holidayInfo && (
                <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs sm:text-sm">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  {holidayInfo.reason}
                </div>
              )}
              
              <div className="text-right">
                <div className="text-lg md:text-xl font-bold text-gray-800">
                  {currentTime.toLocaleTimeString('th-TH')}
                </div>
                <div className="text-xs sm:text-sm text-gray-600">
                  {currentTime.toLocaleDateString('th-TH', { 
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full p-4 overflow-hidden">
        
        <div className="flex items-center justify-center mb-4 md:hidden">
          <div className="flex items-center">
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
              currentStep >= 1 ? 'bg-yellow-400 border-yellow-400 text-white' : 'border-yellow-400 bg-white text-yellow-600'
            }`}>
              1
            </div>
            <div className="ml-2 text-sm text-gray-600">สแกนบัตร</div>
          </div>
          <div className={`w-16 h-1 mx-3 ${
            currentStep >= 2 ? 'bg-yellow-400' : 'bg-gray-300'
          }`}></div>
          <div className="flex items-center">
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
              currentStep >= 2 ? 'bg-yellow-400 border-yellow-400 text-white' : 'border-yellow-400 bg-white text-yellow-600'
            }`}>
              2
            </div>
            <div className="ml-2 text-sm text-gray-600">ยืนยันใบหน้า</div>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-lg shadow-lg p-4 md:p-6 mb-4 md:mb-0 md:mr-4 flex flex-col">
          <div className="hidden md:flex items-center justify-center mb-6">
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                currentStep >= 1 ? 'bg-yellow-400 border-yellow-400 text-white' : 'border-yellow-400 bg-white text-yellow-600'
              }`}>
                1
              </div>
              <div className="ml-2 text-sm text-gray-600">สแกนบัตร</div>
            </div>
            <div className={`w-16 h-1 mx-3 ${
              currentStep >= 2 ? 'bg-yellow-400' : 'bg-gray-300'
            }`}></div>
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                currentStep >= 2 ? 'bg-yellow-400 border-yellow-400 text-white' : 'border-yellow-400 bg-white text-yellow-600'
              }`}>
                2
              </div>
              <div className="ml-2 text-sm text-gray-600">ยืนยันใบหน้า</div>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center mb-4 md:mb-6">
            <div className="relative w-full max-w-full md:max-w-3xl mx-auto aspect-video">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full rounded-lg border-4 ${
                  cameraActive ? 'border-green-400' : 'border-red-400'
                }`}
              />
              <canvas ref={canvasRef} className="hidden" />
              <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs sm:text-sm ${
                  cameraActive ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                }`}>
                <Camera className="w-4 h-4 inline mr-1" />
                {cameraActive ? 'ทำงาน' : 'ไม่ทำงาน'}
              </div>
              
              {scanningMode === 'holiday' && (
                <div className="absolute inset-0 bg-red-500 bg-opacity-20 flex items-center justify-center rounded-lg">
                  <div className="bg-red-500 text-white p-4 rounded-lg text-center">
                    <CalendarX className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-lg font-bold">วันหยุด</div>
                    <div className="text-sm">{holidayInfo?.name}</div>
                  </div>
                </div>
              )}
              
              {countdown > 0 && scanningMode !== 'holiday' && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                  <div className="text-white text-center">
                    <div className="text-4xl font-bold mb-2">{countdown}</div>
                    <div className="text-lg">เตรียมตัวสำหรับการตรวจสอบใบหน้า</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2 text-sm"></h3>
              <form onSubmit={handleManualRFIDSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  ref={manualInputRef}
                  type="text"
                  value={manualRFID}
                  onChange={(e) => setManualRFID(e.target.value)}
                  placeholder="กรอกรหัส RFID สำหรับทดสอบ"
                  className="flex-1 px-3 py-2 border rounded-md"
                  disabled={isProcessing || scanningMode === 'holiday' || scanningMode === 'inactive'}
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                  disabled={isProcessing || scanningMode === 'holiday' || scanningMode === 'inactive' || manualRFID.length < 8}
                >
                  ส่ง
                </button>
              </form>
            </div>
          )}

          <div className="flex-1 flex flex-col justify-center">
            {scanningMode === 'holiday' ? (
              <div className="text-center">
                <h3 className="text-lg font-semibold text-red-600 mb-2">
                  ระบบปิดให้บริการ - วันหยุด
                </h3>
                <div className="mb-2">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm">
                    <CalendarX className="w-5 h-5" />
                    {holidayInfo?.name} ({holidayInfo?.reason})
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  ระบบเปิดให้บริการในวันจันทร์-ศุกร์
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  เวลาใช้งาน: 05:30-09:00 (เข้า) และ 15:30-18:00 (ออก)
                </p>
              </div>
            ) : currentStep === 1 ? (
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {scanningMode === 'inactive' ? 'รอเวลาใช้งาน' : 'รอการสแกนบัตร RFID'}
                </h3>
                {scanningMode === 'inactive' ? (
                  <div className="mb-2">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">
                      <Clock className="w-5 h-5" />
                      เวลาใช้งาน: 05:30-09:00 (เข้า) และ 15:30-18:00 (ออก)
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      เปิดให้บริการเฉพาะวันจันทร์-ศุกร์ (ยกเว้นวันหยุดนักขัตฤกษ์และวันปิดเทอม)
                    </p>
                  </div>
                ) : (
                  <div className="mb-2">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${modeDisplay.bg} ${modeDisplay.color}`}>
                      {modeDisplay.icon}
                      พร้อมสแกน: {modeDisplay.text}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      กรุณาแตะบัตร RFID ที่เครื่องอ่าน
                    </p>
                    {scanData.rfidCardId && (
                      <p className="text-sm text-green-600 mt-1">
                        ตรวจพบบัตร: {scanData.rfidCardId}
                      </p>
                    )}
                  </div>
                )}

                {isProcessing && (
                  <div className="text-center mt-2">
                    <div className="inline-flex items-center gap-2 text-yellow-600 text-sm">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                      กำลังประมวลผล...
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">ตรวจสอบใบหน้า (อัตโนมัติ)</h3>
                {studentData && (
                  <div className="mb-2">
                    <p className="text-gray-600 text-sm">
                      กำลังยืนยันตัวตนของ <strong>{studentData.name}</strong>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      ชั้น: {studentData.grade}
                    </p>
                  </div>
                )}

                <div className="text-center">
                  <div className="inline-flex items-center gap-2 text-blue-600 text-sm">
                    <div className="animate-pulse rounded-full h-4 w-4 bg-blue-600"></div>
                    กำลังตรวจสอบใบหน้าอัตโนมัติ...
                  </div>
                </div>
              </div>
            )}
          </div>

          {scanResult && (
            <div className={`mt-4 p-3 rounded-lg border-l-4 ${
              scanResult.success 
                ? 'bg-green-50 border-green-400' 
                : 'bg-red-50 border-red-400'
            }`}>
              <div className="flex items-start">
                <div className={scanResult.success ? 'text-green-500' : 'text-red-500'}>
                  {scanResult.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                </div>
                <div className="ml-3 text-sm">
                  <h3 className="font-semibold">{scanResult.message}</h3>
                  {scanResult.success && scanResult.student && (
                    <div className="text-xs text-gray-600 mt-1">
                      <p>ชั้น: {scanResult.student.grade}</p>
                      {scanResult.scan_time && (
                        <p>เวลา: {scanResult.scan_time}</p>
                      )}
                    </div>
                  )}
                  {!scanResult.success && scanResult.error && (
                    <p className="text-xs text-gray-500 mt-1">
                      รหัสข้อผิดพลาด: {scanResult.error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-4 md:p-6 md:w-1/3 flex flex-col">
          <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-4">ประวัติการสแกนล่าสุด</h2>
          
          <div className="flex-1 space-y-4 overflow-y-auto">
            {scanHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">ยังไม่มีประวัติการสแกน</p>
                <p className="text-xs mt-1">
                  {scanningMode === 'holiday' ? `วันหยุด: ${holidayInfo?.name}` : 
                    scanningMode === 'inactive' ? 'รอเวลาใช้งาน' : 'ระบบพร้อมใช้งาน'}
                </p>
              </div>
            ) : (
              scanHistory.map((scan) => (
                <div key={scan.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      {scan.image ? (
                        <img 
                          src={scan.image} 
                          alt="Student" 
                          className="w-12 h-12 rounded-lg object-cover border-2 border-gray-300"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                          <User className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* BUG FIX: Changed from first_name/last_name to the consistent 'name' property */}
                      <h3 className="font-semibold text-gray-800 text-sm truncate">{scan.student.name}</h3>
                      <p className="text-xs text-gray-600">รหัสนักเรียน: {scan.student.student_id}</p>
                      <p className="text-xs text-gray-600">ชั้น: ป.{scan.student.grade}/{scan.student.classroom}</p>
                      <p className="text-xs text-gray-600">
                        เวลาสแกน: {new Date(scan.scanTime).toLocaleString('th-TH')}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                          scan.scanType === 'check_in' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {scan.scanType === 'check_in' ? 'เข้า' : 'ออก'}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${scan.attendanceStatus.bgColor} ${scan.attendanceStatus.color}`}>
                          {scan.attendanceStatus.status}
                        </span>
                        <span className="px-1.5 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          อัตโนมัติ
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {scanningMode === 'holiday' && (
            <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
              <h4 className="text-sm font-semibold text-red-800 mb-1">ข้อมูลวันหยุด</h4>
              <div className="text-xs text-red-700">
                <p><strong>ประเภท:</strong> {holidayInfo?.reason}</p>
                <p><strong>ชื่อวันหยุด:</strong> {holidayInfo?.name}</p>
                <p className="mt-2 text-xs text-red-600">
                  ระบบจะเปิดให้บริการอีกครั้งในวันทำการถัดไป (จันทร์-ศุกร์)
                </p>
              </div>
            </div>
          )}
          
          {scanningMode !== 'holiday' && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-800 mb-1">วันหยุดถัดไป</h4>
              <div className="text-xs text-blue-700">
                <p>ระบบจะแสดงข้อมูลวันหยุดถัดไปที่นี่</p>
                <p className="text-xs text-blue-600 mt-1">
                  เพื่อให้ทราบล่วงหน้าว่าวันไหนระบบจะปิดให้บริการ
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutoRFIDScanningPage;