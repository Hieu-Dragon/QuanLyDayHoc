import React, { useState, useEffect } from 'react';
import { auth, loginWithGoogle } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Bot, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthWrapperProps {
  children: (user: User) => React.ReactNode;
}

export const AuthWrapper = ({ children }: AuthWrapperProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="w-12 h-12 rounded-full absolute border-4 border-slate-200"></div>
        <div className="w-12 h-12 rounded-full absolute border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 relative overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[100px]" />
        
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="z-10 bg-white/80 backdrop-blur-xl p-10 rounded-[32px] shadow-2xl border border-white/50 w-full max-w-md flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-primary/30">
              <Bot size={40} />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">EduManager</h1>
            <p className="text-slate-500 mb-10 text-sm font-medium">Nền tảng quản lý trung tâm toàn diện với AI</p>

            <button 
              onClick={loginWithGoogle}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border border-slate-200 hover:border-primary/50 hover:bg-slate-50 rounded-2xl text-slate-700 font-semibold shadow-sm transition-all group"
            >
              <LogIn size={20} className="text-slate-400 group-hover:text-primary transition-colors" />
              Đăng nhập bằng Google
            </button>
            
            <p className="mt-8 text-xs text-slate-400">
              Bằng việc đăng nhập, bạn đồng ý với Điều khoản của chúng tôi.
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return <>{children(user)}</>;
};
