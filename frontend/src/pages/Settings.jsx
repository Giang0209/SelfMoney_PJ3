import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/auth.api';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import CustomDatePicker from '../components/common/CustomDatePicker';
import CustomSelect from '../components/common/CustomSelect';
import Button from '../components/common/Button';
import {
  Settings as SettingsIcon,
  User,
  Mail,
  Lock,
  ShieldCheck,
  Calendar,
  Phone,
  Camera,
  Trash2,
  Sparkles,
  Info,
  Check
} from 'lucide-react';

export const Settings = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  let toastApi = null;
  try {
    toastApi = useToast();
  } catch (e) {
    // Fallback nếu không có ToastProvider
  }

  const showNotification = (msg, type = 'success') => {
    if (toastApi?.addToast) {
      toastApi.addToast(msg, type);
    } else {
      alert(msg);
    }
  };

  // State Profile: Tên, Gmail, Ngày sinh, Giới tính, SĐT, Avatar
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email] = useState(user?.email || '');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Nam');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState(user?.avatar || null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Đồng bộ thông tin khi user được tải
  useEffect(() => {
    if (user) {
      if (user.full_name) setFullName(user.full_name);
      if (user.avatar !== undefined) setAvatar(user.avatar || null);
      if (user.date_of_birth) {
        // Cắt chuỗi YYYY-MM-DD
        const formattedDate = String(user.date_of_birth).includes('T')
          ? String(user.date_of_birth).split('T')[0]
          : String(user.date_of_birth);
        setDateOfBirth(formattedDate);
      }
      if (user.gender) setGender(user.gender);
      if (user.phone) setPhone(user.phone);
    }
  }, [user]);

  // Luôn tải lại thông tin mới nhất từ máy chủ khi vào trang Cài đặt
  useEffect(() => {
    authApi
      .getMe()
      .then((res) => {
        if (res.success && res.data) {
          const u = res.data;
          if (updateUser) updateUser(u);
          if (u.full_name) setFullName(u.full_name);
          if (u.avatar !== undefined) setAvatar(u.avatar || null);
          if (u.date_of_birth) {
            const formattedDate = String(u.date_of_birth).includes('T')
              ? String(u.date_of_birth).split('T')[0]
              : String(u.date_of_birth);
            setDateOfBirth(formattedDate);
          }
          if (u.gender) setGender(u.gender);
          if (u.phone) setPhone(u.phone);
        }
      })
      .catch(() => {});
  }, [updateUser]);

  // Xử lý tải ảnh đại diện lên và nén nhẹ bằng canvas
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showNotification('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP)!', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotification('Kích thước ảnh tối đa là 5MB!', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 400;
        let w = img.width;
        let h = img.height;

        if (w > h) {
          if (w > MAX_DIM) {
            h = Math.round((h * MAX_DIM) / w);
            w = MAX_DIM;
          }
        } else {
          if (h > MAX_DIM) {
            w = Math.round((w * MAX_DIM) / h);
            h = MAX_DIM;
          }
        }

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const base64Data = canvas.toDataURL('image/jpeg', 0.85);
        setAvatar(base64Data);
        showNotification('Đã tải ảnh xem trước. Nhấn "Lưu thông tin" để lưu cập nhật!', 'info');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveAvatar = () => {
    setAvatar(null);
    showNotification('Đã gỡ ảnh đại diện. Hãy nhấn "Lưu thông tin" để cập nhật!', 'info');
  };

  // State Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Submit cập nhật thông tin cá nhân
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showNotification('Họ và tên không được để trống!', 'error');
      return;
    }

    setProfileLoading(true);
    try {
      const res = await authApi.updateProfile({
        full_name: fullName,
        date_of_birth: dateOfBirth || null,
        gender: gender || 'Nam',
        phone: phone || null,
        avatar: avatar
      });
      if (res.success && res.data) {
        if (updateUser) {
          updateUser(res.data);
        }
        showNotification('Cập nhật thông tin và ảnh đại diện thành công!', 'success');
      }
    } catch (err) {
      showNotification(err.message || 'Cập nhật thất bại!', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Submit đổi mật khẩu
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      showNotification('Mật khẩu mới phải có ít nhất 8 ký tự!', 'error');
      return;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(newPassword) && !/[^a-zA-Z0-9]/.test(newPassword)) {
      showNotification('Mật khẩu mới phải chứa ít nhất 1 ký tự đặc biệt (ví dụ: @, #, $, !...)!', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showNotification('Mật khẩu xác nhận không khớp!', 'error');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      if (res.success) {
        showNotification(res.message || 'Đổi mật khẩu thành công!', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      showNotification(err.message || 'Đổi mật khẩu thất bại!', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          <span className="p-2 bg-[#A0C4FF]/40 text-blue-800 rounded-2xl">
            <SettingsIcon size={20} />
          </span>
          <span>Cài Đặt</span>
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
          Quản lý thông tin hồ sơ cá nhân và bảo mật tài khoản của bạn
        </p>
      </div>

      {/* 2 KHỐI XẾP TRÊN DƯỚI (FLEX COL) */}
      <div className="flex flex-col gap-6">
        {/* KHỐI 1 (TRÊN): THÔNG TIN CÁ NHÂN & AVATAR */}
        <Card variant="white">
          {/* Header kết hợp: 1 bên Avatar, 1 bên dòng Thông tin cá nhân (không có chữ nhỏ giải thích) */}
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 pb-5 border-b border-slate-100">
            {/* 1 bên: Avatar */}
            <div className="relative group flex-shrink-0">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] p-1 shadow-md">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={fullName || 'Avatar'}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span className="text-2xl font-black text-slate-700 uppercase select-none">
                      {fullName ? fullName.charAt(0) : 'U'}
                    </span>
                  )}
                </div>
              </div>

              {/* Nút Camera góc Avatar */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 bg-[#A0C4FF] hover:bg-[#8ebbff] text-slate-800 rounded-full shadow-md border-2 border-white transition-all transform hover:scale-105 cursor-pointer"
                title="Tải ảnh lên"
              >
                <Camera size={14} />
              </button>
            </div>

            {/* 1 bên: Dòng Thông tin cá nhân */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2.5">
                <span className="p-2 rounded-2xl bg-blue-50 text-blue-600">
                  <User size={20} />
                </span>
                <h3 className="text-lg font-bold text-slate-800">Thông tin cá nhân</h3>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />

              {avatar && (
                <div className="mt-2 flex justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-all border border-rose-100 cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Gỡ ảnh</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-5 mt-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Họ và tên */}
              <Input
                label="Họ và tên"
                type="text"
                icon={User}
                placeholder="Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              {/* Gmail */}
              <Input
                label="Gmail"
                type="email"
                icon={Mail}
                value={user?.email || email}
                disabled
              />

              {/* Ngày tháng năm sinh */}
              <CustomDatePicker
                label="Ngày tháng năm sinh"
                value={dateOfBirth}
                onChange={setDateOfBirth}
                placeholder="Chọn ngày sinh..."
              />

              {/* Giới tính */}
              <CustomSelect
                label="Giới tính"
                value={gender}
                onChange={setGender}
                options={[
                  { value: 'Nam', label: 'Nam' },
                  { value: 'Nữ', label: 'Nữ' },
                  { value: 'Khác', label: 'Khác' }
                ]}
              />

              {/* Số điện thoại (SĐT) */}
              <div className="sm:col-span-2">
                <Input
                  label="Số điện thoại (SĐT)"
                  type="tel"
                  icon={Phone}
                  placeholder="Vd: 0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="primary"
                loading={profileLoading}
                className="font-bold px-8 py-3 rounded-2xl shadow-sm"
              >
                Lưu thông tin
              </Button>
            </div>
          </form>
        </Card>

        {/* KHỐI 2 (DƯỚI): ĐỔI MẬT KHẨU */}
        <Card
          variant="pink"
          title="Bảo mật & Đổi mật khẩu"
          icon={ShieldCheck}
        >
          <form onSubmit={handleChangePassword} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Mật khẩu hiện tại */}
              <Input
                label="Mật khẩu hiện tại"
                type="password"
                icon={Lock}
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              {/* Mật khẩu mới */}
              <Input
                label="Mật khẩu mới"
                type="password"
                icon={Lock}
                placeholder="Tối thiểu 8 ký tự"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              {/* Xác nhận mật khẩu mới */}
              <Input
                label="Xác nhận mật khẩu"
                type="password"
                icon={Lock}
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {/* Hướng dẫn quy định tạo mật khẩu */}
            <div className="p-3.5 bg-pink-50/60 border border-pink-100 rounded-2xl text-[11px] text-slate-600 space-y-1.5">
              <p className="font-extrabold text-pink-900 flex items-center gap-1.5">
                <Info size={13} className="text-pink-500 shrink-0" />
                <span>Quy định tạo mật khẩu an toàn:</span>
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-medium">
                <li className={`flex items-center gap-1.5 transition-colors ${newPassword.length >= 8 ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {newPassword.length >= 8 ? <Check size={12} className="text-emerald-600 shrink-0" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />}
                  <span>Tối thiểu 8 ký tự (bắt buộc)</span>
                </li>
                <li className={`flex items-center gap-1.5 transition-colors ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(newPassword) || /[^a-zA-Z0-9]/.test(newPassword) ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(newPassword) || /[^a-zA-Z0-9]/.test(newPassword) ? <Check size={12} className="text-emerald-600 shrink-0" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />}
                  <span>1 ký tự đặc biệt (@, #...) (bắt buộc)</span>
                </li>
              </ul>
              <p className="text-[10px] text-slate-400 italic">
                * Có thể kết hợp thêm chữ cái và số (0-9) tùy chọn để tăng tính bảo mật.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="pink"
                loading={passwordLoading}
                className="font-bold px-8 py-3 rounded-2xl shadow-sm bg-[#FFC6FF] hover:bg-[#ffb0ff]"
              >
                Cập nhật mật khẩu
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
