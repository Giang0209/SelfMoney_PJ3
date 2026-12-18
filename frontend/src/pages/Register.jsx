import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { Mail, Lock, User, Sparkles, AlertCircle, Info, Check } from 'lucide-react';

export const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Mật khẩu phải chứa ít nhất 8 ký tự!');
      return;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password) && !/[^a-zA-Z0-9]/.test(password)) {
      setError('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (ví dụ: @, #, $, !...)!');
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, fullName);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Đăng ký không thành công');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#FFF0F5] via-[#F8FAFC] to-[#E8F0FE] flex items-center justify-center p-4">
      {/* Background blobs */}
      <div className="fixed top-10 right-10 w-72 h-72 bg-[#FFC6FF]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 left-10 w-72 h-72 bg-[#A0C4FF]/25 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-2xl shadow-pastel mb-3">
            🌸
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Self<span className="text-[#A0C4FF]">Money</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Bắt đầu hành trình quản lý tài chính thông minh & ngọt ngào!
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-white/90 backdrop-blur-xl rounded-4xl p-8 shadow-xl border border-blue-50/80">
          <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <span>Tạo tài khoản mới</span>
            <Sparkles size={16} className="text-[#FFC6FF]" />
          </h2>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2.5">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Họ và tên"
              type="text"
              placeholder="Nguyễn Văn A"
              icon={User}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              label="Email"
              type="email"
              placeholder="example@gmail.com"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Mật khẩu"
              type="password"
              placeholder="Tối thiểu 8 ký tự"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* Hướng dẫn quy định tạo mật khẩu */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl text-[11px] text-slate-600 space-y-1.5 -mt-1">
              <p className="font-extrabold text-blue-900 flex items-center gap-1.5">
                <Info size={13} className="text-blue-500 shrink-0" />
                <span>Quy định tạo mật khẩu an toàn:</span>
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-medium">
                <li className={`flex items-center gap-1.5 transition-colors ${password.length >= 8 ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {password.length >= 8 ? <Check size={12} className="text-emerald-600 shrink-0" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />}
                  <span>Tối thiểu 8 ký tự (bắt buộc)</span>
                </li>
                <li className={`flex items-center gap-1.5 transition-colors ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password) || /[^a-zA-Z0-9]/.test(password) ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password) || /[^a-zA-Z0-9]/.test(password) ? <Check size={12} className="text-emerald-600 shrink-0" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />}
                  <span>1 ký tự đặc biệt (@, #...) (bắt buộc)</span>
                </li>
              </ul>
              <p className="text-[10px] text-slate-400 italic">
                * Có thể kết hợp thêm chữ cái và số (0-9) tùy chọn để tăng tính bảo mật.
              </p>
            </div>

            <Input
              label="Xác nhận mật khẩu"
              type="password"
              placeholder="Nhập lại mật khẩu"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="pink"
                loading={loading}
                className="w-full py-3.5 text-base font-extrabold rounded-2xl shadow-md bg-[#FFC6FF] hover:bg-[#ffb0ff]"
              >
                Đăng ký tài khoản
              </Button>
            </div>
          </form>

          {/* Footer Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs font-semibold text-slate-500">
              Đã có tài khoản?{' '}
              <Link
                to="/login"
                className="font-bold text-[#346dbd] hover:text-[#204983] transition-colors"
              >
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

