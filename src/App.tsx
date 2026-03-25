/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Calendar, 
  CheckSquare, 
  BarChart3, 
  CreditCard, 
  Settings, 
  LayoutDashboard,
  Plus,
  Search,
  ChevronRight,
  Bell,
  Menu,
  X,
  BrainCircuit,
  FileText,
  Download,
  Upload,
  LogOut,
  Bot,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, isSameMonth } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { GoogleGenAI } from "@google/genai";
import { marked } from 'marked';

import { cn } from './lib/utils';
import { AppData, Student, Class, Attendance, AcademicRecord, TuitionFee } from './types';
import { MOCK_DATA } from './constants';
import { SidebarItem } from './components/ui/SidebarItem';
import { Card } from './components/ui/Card';
import { StatCard } from './components/ui/StatCard';
import { StudentsView } from './components/views/StudentsView';
import { AttendanceView } from './components/views/AttendanceView';
import { TuitionView } from './components/views/TuitionView';
import { Chatbot } from './components/ui/Chatbot';
import { logout, saveAppDataToFirestore, loadAppDataFromFirestore } from './lib/firebase';
import { User } from 'firebase/auth';

// --- Main App ---

interface AppProps {
  user: User;
}

export default function App({ user }: AppProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<AppData>(MOCK_DATA);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('GEMINI_API_KEY') || '');
  const [aiModel, setAiModel] = useState(() => localStorage.getItem('GEMINI_AI_MODEL') || 'gemini-3-flash-preview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [aiReport, setAiReport] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiSteps, setAiSteps] = useState<{ id: number, name: string, status: 'pending' | 'running' | 'success' | 'error', errorMsg?: string }[]>([
    { id: 1, name: 'Phân tích tổng quan lớp học', status: 'pending' },
    { id: 2, name: 'Đánh giá chuyên sâu học sinh', status: 'pending' },
    { id: 3, name: 'Đề xuất định hướng học tập', status: 'pending' }
  ]);

  useEffect(() => {
    loadAppDataFromFirestore(user.uid).then(savedData => {
      if (savedData) setData(savedData);
      setDataLoaded(true);
    });
  }, [user.uid]);

  useEffect(() => {
    if (dataLoaded) {
      saveAppDataToFirestore(user.uid, data);
    }
  }, [data, dataLoaded, user.uid]);

  useEffect(() => {
    if (!apiKey) {
      setShowSettings(true);
    }
  }, [apiKey]);

  const handleSaveApiKey = () => {
    if (!apiKey.trim()) return;
    localStorage.setItem('GEMINI_API_KEY', apiKey);
    localStorage.setItem('GEMINI_AI_MODEL', aiModel);
    setShowSettings(false);
  };

  const FALLBACK_MODELS = ['gemini-3-flash-preview', 'gemini-3-pro-preview', 'gemini-2.5-flash'];

  const generateWithFallback = async (prompt: string, initialModel: string) => {
    const genAI = new GoogleGenAI({ apiKey });
    let modelsToTry = [initialModel, ...FALLBACK_MODELS.filter(m => m !== initialModel)];
    let lastError: any = null;
    for (const modelName of modelsToTry) {
      try {
        const model = genAI.models.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        return { text: result.response.text(), usedModel: modelName };
      } catch (error: any) {
        console.warn(`Model ${modelName} failed, falling back...`, error);
        lastError = error;
      }
    }
    throw lastError;
  };

  const generateAIReport = async () => {
    if (!apiKey) {
      alert('Vui lòng nhập Gemini API Key trong phần Cài đặt.');
      setShowSettings(true);
      return;
    }

    setIsGeneratingAI(true);
    setAiReport('');
    setAiSteps(prev => prev.map(s => ({ ...s, status: 'pending', errorMsg: undefined })));
    
    let combinedReport = "";

    const prompts = [
      `Bạn là trợ lý ảo giáo dục. Hãy phân tích tổng quan sĩ số lớp học và giới tính dựa trên dữ liệu học sinh: ${JSON.stringify(data.students)}`,
      `Đánh giá chuyên sâu về chuyên cần và điểm số: ${JSON.stringify(data.attendance)} và ${JSON.stringify(data.academicRecords)}`,
      `Đề xuất định hướng học tập và nhắc nhở học phí tháng này: ${JSON.stringify(data.tuitionFees)}`
    ];

    for (let i = 0; i < 3; i++) {
       setAiSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'running' } : s));
       try {
         const result = await generateWithFallback(prompts[i], aiModel);
         combinedReport += `\n\n### Phần ${i + 1}: ${aiSteps[i].name}\n\n` + result.text;
         setAiSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'success' } : s));
       } catch (error: any) {
         const errorMsg = error.message?.includes('429') ? '429 RESOURCE_EXHAUSTED' : (error.message || 'Lỗi không kết nối được tới AI');
         setAiSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'error', errorMsg } : s));
         setIsGeneratingAI(false);
         return;
       }
    }

    setAiReport(combinedReport);
    setIsGeneratingAI(false);
  };

  // --- Renderers ---

  const renderDashboard = () => {
    const totalStudents = data.students.length;
    const activeClasses = data.classes.length;
    const attendanceRate = Math.round((data.attendance.filter(a => a.status === 'present').length / data.attendance.length) * 100) || 0;
    const unpaidFees = data.tuitionFees.filter(f => f.status === 'unpaid').length;

    const chartData = data.academicRecords.slice(-10).map(r => ({
      name: data.students.find(s => s.id === r.studentId)?.name || 'Unknown',
      score: r.score
    }));

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Tổng học sinh" value={totalStudents} icon={Users} color="bg-primary" trend="+2 tháng này" />
          <StatCard label="Lớp học đang mở" value={activeClasses} icon={Calendar} color="bg-secondary" />
          <StatCard label="Tỷ lệ chuyên cần" value={`${attendanceRate}%`} icon={CheckSquare} color="bg-success" />
          <StatCard label="Học phí chưa đóng" value={unpaidFees} icon={CreditCard} color="bg-error" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Kết quả học tập gần đây">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 10]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="score" fill="#4A90E2" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Phân tích AI thông minh" action={
            <button 
              onClick={generateAIReport}
              disabled={isGeneratingAI}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              <BrainCircuit size={16} />
              {isGeneratingAI ? "Đang phân tích..." : "Tạo báo cáo AI"}
            </button>
          }>
            <div className="min-h-64 max-h-96 overflow-y-auto pr-2">
              {isGeneratingAI || aiSteps.some(s => s.status === 'running' || s.status === 'error') ? (
              <div className="flex flex-col items-center justify-center py-10 bg-slate-50/50 rounded-xl border border-slate-200">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <Bot size={32} className="text-primary animate-pulse" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-6">Tiến trình AI Phân tích</h3>
                <div className="w-full max-w-md space-y-4">
                  {aiSteps.map(step => (
                    <div key={step.id} className={cn("flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm transition-all border", 
                      step.status === 'error' ? "border-error" : "border-slate-100"
                    )}>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold",
                        step.status === 'success' ? "bg-success text-white" :
                        step.status === 'error' ? "bg-error text-white" :
                        step.status === 'running' ? "bg-primary/20 text-primary animate-pulse border border-primary/30" :
                        "bg-slate-100 text-slate-400"
                      )}>
                        {step.status === 'success' ? <Check size={16} /> :
                         step.status === 'error' ? <X size={16} /> : 
                         step.id}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800 text-sm">{step.name}</h4>
                        <p className={cn("text-xs mt-1 font-medium", 
                          step.status === 'error' ? "text-error" : 
                          step.status === 'success' ? "text-success" : "text-slate-500"
                        )}>
                          {step.status === 'pending' ? 'Bấm để chuẩn bị...' :
                           step.status === 'running' ? 'Đang chạy phân tích...' :
                           step.status === 'success' ? 'Hoàn tất' :
                           `Đã dừng do lỗi: ${step.errorMsg}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : aiReport ? (
                <div className="markdown-body text-slate-700" dangerouslySetInnerHTML={{ __html: marked(aiReport) }} />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <BrainCircuit size={48} className="mb-4 opacity-20" />
                  <p>Nhấn nút để AI phân tích dữ liệu học tập của bạn.</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  };


  if (!dataLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium">Đang đồng bộ dữ liệu của bạn...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-white border-r border-slate-100 flex flex-col overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <BrainCircuit size={24} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              EduManager AI
            </h1>
          </div>

          <nav className="space-y-2">
            <SidebarItem icon={LayoutDashboard} label="Tổng quan" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <SidebarItem icon={Users} label="Học sinh" active={activeTab === 'students'} onClick={() => setActiveTab('students')} />
            <SidebarItem icon={CheckSquare} label="Điểm danh" active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} />
            <SidebarItem icon={BarChart3} label="Kết quả" active={activeTab === 'results'} onClick={() => setActiveTab('results')} />
            <SidebarItem icon={CreditCard} label="Học phí" active={activeTab === 'tuition'} onClick={() => setActiveTab('tuition')} />
            <SidebarItem icon={Calendar} label="Lịch học" active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')} />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-50">
          <SidebarItem icon={Settings} label="Cài đặt" active={activeTab === 'settings'} onClick={() => setShowSettings(true)} />
          <button className="flex items-center w-full gap-3 px-4 py-3 mt-2 text-slate-400 hover:text-error transition-colors rounded-lg">
            <LogOut size={20} />
            <span className="font-medium">Đăng xuất</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
              {isSidebarOpen ? <Menu size={20} /> : <Menu size={20} />}
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Tìm kiếm học sinh, lớp học..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSettings(true)}
              className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-50 border border-error/20 rounded-full hover:bg-error/5 transition-colors group"
            >
              <Settings size={16} className="text-slate-500 group-hover:text-error" />
              <span className="text-sm font-medium text-error group-hover:underline">
                Lấy API key để sử dụng app
              </span>
            </button>
            <button 
              onClick={logout}
              className="p-2 text-slate-500 hover:bg-error hover:text-white rounded-lg relative transition-colors"
              title="Đăng xuất"
            >
              <LogOut size={20} />
            </button>
            <button className="flex items-center gap-2 hover:bg-slate-50 p-1 pr-3 rounded-full border border-transparent hover:border-slate-200 transition-all">
              <img src={user.photoURL || "https://i.pravatar.cc/150?u=a042581f4e29026704d"} alt="Avatar" className="w-8 h-8 rounded-full border border-slate-200" />
              <div className="flex flex-col items-start leading-none hidden sm:flex">
                <span className="text-sm font-bold text-slate-800">{user.displayName || "Giám đốc"}</span>
                <span className="text-[10px] text-slate-500 font-medium">{user.email || "Quản trị viên"}</span>
              </div>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && renderDashboard()}
              {activeTab === 'students' && <StudentsView students={data.students} classes={data.classes} attendance={data.attendance} academicRecords={data.academicRecords} tuitionFees={data.tuitionFees} />}
              {activeTab === 'attendance' && <AttendanceView students={data.students} classes={data.classes} attendance={data.attendance} />}
              {activeTab === 'tuition' && <TuitionView students={data.students} tuitionFees={data.tuitionFees} />}
              {activeTab === 'results' && (
                <div className="space-y-6">
                  <Card title="Cập nhật điểm số" action={
                    <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                      <Plus size={16} />
                      Nhập điểm mới
                    </button>
                  }>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-slate-100">
                            <th className="pb-4 font-semibold text-slate-600">Ngày</th>
                            <th className="pb-4 font-semibold text-slate-600">Học sinh</th>
                            <th className="pb-4 font-semibold text-slate-600">Loại bài</th>
                            <th className="pb-4 font-semibold text-slate-600">Điểm</th>
                            <th className="pb-4 font-semibold text-slate-600">Nhận xét</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {data.academicRecords.map(record => (
                            <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 text-slate-600">{record.date}</td>
                              <td className="py-4 font-medium text-slate-800">{data.students.find(s => s.id === record.studentId)?.name}</td>
                              <td className="py-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-lg text-xs font-medium",
                                  record.type === 'test' ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
                                )}>
                                  {record.type === 'test' ? 'Kiểm tra' : record.type === 'homework' ? 'Bài tập' : 'Tại lớp'}
                                </span>
                              </td>
                              <td className="py-4 font-bold text-slate-800">{record.score}/{record.maxScore}</td>
                              <td className="py-4 text-slate-500 text-sm">{record.comment}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}
              {activeTab === 'schedule' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.classes.map(cls => (
                    <Card key={cls.id} title={cls.name} subtitle={cls.subject}>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-slate-600">
                          <Calendar size={18} className="text-primary" />
                          <div className="text-sm">
                            {cls.schedule.map((s, i) => <p key={i}>{s}</p>)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600">
                          <Users size={18} className="text-primary" />
                          <p className="text-sm">{data.students.filter(s => s.classId === cls.id).length} học sinh</p>
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                          <span className="text-sm font-bold text-slate-800">{cls.feePerSession.toLocaleString()}đ / buổi</span>
                          <button className="text-primary text-sm font-semibold hover:underline">Chi tiết</button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (apiKey) setShowSettings(false); }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-800">Cài đặt hệ thống</h3>
                {apiKey && (
                  <button onClick={() => setShowSettings(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                )}
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Chọn Model AI</label>
                  <select 
                    value={aiModel} 
                    onChange={(e) => setAiModel(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
                  >
                    <option value="gemini-3-flash-preview">gemini-3-flash-preview (Default)</option>
                    <option value="gemini-3-pro-preview">gemini-3-pro-preview</option>
                    <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Gemini API Key <span className="text-error">*</span></label>
                  <input 
                    type="password" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Nhập API Key của bạn..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                  {!apiKey && (
                    <p className="mt-2 text-xs text-error font-medium">Bắt buộc phải nhập API Key để tiếp tục sử dụng ứng dụng.</p>
                  )}
                  <p className="mt-2 text-xs text-slate-500 italic">
                    Lấy API Key tại <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-primary hover:underline font-medium">Google AI Studio</a>.
                  </p>
                </div>
                
                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => {
                      const dataStr = JSON.stringify(data, null, 2);
                      const blob = new Blob([dataStr], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `edumanager_backup_${format(new Date(), 'yyyyMMdd')}.json`;
                      a.click();
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <Download size={18} />
                    Sao lưu dữ liệu
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors opacity-50 cursor-not-allowed">
                    <Upload size={18} />
                    Khôi phục
                  </button>
                </div>
              </div>
              <div className="p-6 bg-slate-50 flex gap-3 border-t border-slate-100">
                {apiKey && (
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="flex-1 px-4 py-3 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Hủy
                  </button>
                )}
                <button 
                  onClick={handleSaveApiKey}
                  disabled={!apiKey.trim()}
                  className="flex-[2] px-4 py-3 bg-primary text-white rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:shadow-none"
                >
                  Lưu thiết lập
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Chatbot Widget */}
      <Chatbot apiKey={apiKey} data={data} />
    </div>
  );
}
