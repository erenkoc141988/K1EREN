
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Post, PostType, User, AppState, PollOption } from './types';
import { Icons, ADMIN_PHONE, LOGO_URL } from './constants';

// --- Helper Functions ---
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

// --- Sub-components ---

const AuthScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP' | 'REGISTER'>('PHONE');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');

  const handlePhoneSubmit = () => {
    if (phone.length < 10) return;
    setStep('OTP');
  };

  const handleOtpSubmit = () => {
    if (otp !== '1234') {
      alert('Hatalı kod! Lütfen 1234 deneyin.');
      return;
    }
    
    const existingUsers = JSON.parse(localStorage.getItem('yb_users') || '[]');
    const user = existingUsers.find((u: User) => u.phone === phone);
    
    if (user) {
      onLogin(user);
    } else {
      setStep('REGISTER');
    }
  };

  const handleRegister = () => {
    const newUser: User = {
      phone,
      name,
      surname,
      isAdmin: phone === ADMIN_PHONE,
      isVerified: true,
      debt: 0,
      profilePic: `https://api.dicebear.com/7.x/initials/svg?seed=${name} ${surname}`
    };
    const users = JSON.parse(localStorage.getItem('yb_users') || '[]');
    users.push(newUser);
    localStorage.setItem('yb_users', JSON.stringify(users));
    onLogin(newUser);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-green-50 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden p-8 border border-green-100">
        <div className="flex flex-col items-center mb-8">
          <img src={LOGO_URL} alt="Logo" className="w-24 h-24 object-contain rounded-full border-4 border-green-50 mb-4 bg-white" />
          <h1 className="text-2xl font-bold text-green-800 text-center leading-tight">Yeşilbük Köyü Derneği</h1>
          <p className="text-gray-400 text-sm mt-1">Dijital Dernek Yönetimi</p>
        </div>

        {step === 'PHONE' && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-gray-600">Telefon Numaranız</label>
            <input
              type="tel"
              placeholder="5xx xxx xx xx"
              className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-none text-lg tracking-wider transition-colors bg-gray-50"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
            <button
              onClick={handlePhoneSubmit}
              disabled={phone.length < 10}
              className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-all shadow-lg shadow-green-100 disabled:opacity-50"
            >
              Devam Et
            </button>
          </div>
        )}

        {step === 'OTP' && (
          <div className="space-y-4 text-center">
            <p className="text-gray-600">Telefona gelen doğrulama kodunu girin.</p>
            <p className="text-xs text-gray-400 font-mono">(Kod: 1234)</p>
            <input
              type="text"
              placeholder="0000"
              maxLength={4}
              className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-none text-center text-3xl font-mono tracking-widest bg-gray-50"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button
              onClick={handleOtpSubmit}
              className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-all shadow-lg shadow-green-100"
            >
              Giriş Yap
            </button>
            <button onClick={() => setStep('PHONE')} className="text-green-600 text-sm font-medium">Numarayı Değiştir</button>
          </div>
        )}

        {step === 'REGISTER' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">Üyelik Formu</h2>
            <input
              type="text"
              placeholder="Adınız"
              className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-none bg-gray-50"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Soyadınız"
              className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-green-500 outline-none bg-gray-50"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
            />
            <button
              onClick={handleRegister}
              disabled={!name || !surname}
              className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg active:scale-[0.98] shadow-lg disabled:opacity-50"
            >
              Kaydı Tamamla
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const PostCard: React.FC<{ post: Post; onVote?: (postId: string, optionId: string) => void }> = ({ post, onVote }) => {
  return (
    <div className="bg-white mb-6 shadow-sm md:rounded-3xl border border-gray-100 overflow-hidden mx-auto max-w-2xl">
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center overflow-hidden border">
           <img src={LOGO_URL} alt="Admin" className="w-full h-full object-cover" />
        </div>
        <div>
          <h4 className="font-bold text-gray-900 text-sm">{post.author}</h4>
          <p className="text-[10px] text-gray-400">{new Date(post.createdAt).toLocaleDateString('tr-TR')} • {new Date(post.createdAt).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}</p>
        </div>
      </div>
      
      <div className="px-4 pb-3">
        <h3 className="font-bold text-gray-800 mb-1">{post.title}</h3>
        {post.content && <p className="text-gray-600 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>}
      </div>

      {post.type === PostType.IMAGE && post.mediaUrl && (
        <div className="w-full bg-gray-100">
           <img src={post.mediaUrl} alt="Paylaşım" className="w-full h-auto object-contain max-h-[500px]" loading="lazy" />
        </div>
      )}

      {post.type === PostType.VIDEO && post.mediaUrl && (
        <div className="w-full bg-black">
          <video src={post.mediaUrl} controls className="w-full max-h-[500px]" />
        </div>
      )}

      {post.type === PostType.POLL && post.pollOptions && (
        <div className="px-4 pb-6 space-y-2 mt-2">
          {post.pollOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onVote && onVote(post.id, opt.id)}
              className="w-full p-3 text-left border-2 border-gray-50 rounded-2xl hover:bg-green-50 hover:border-green-100 transition-all flex justify-between items-center group"
            >
              <span className="font-semibold text-gray-700 text-sm">{opt.text}</span>
              <span className="text-xs text-green-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">{opt.votes} Oy</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AdminPanel: React.FC<{ onPostAdded: () => void }> = ({ onPostAdded }) => {
  const [postType, setPostType] = useState<PostType>(PostType.TEXT);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Dosya çok büyük! Lütfen 2MB altında bir dosya seçin.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      
      setIsProcessing(true);
      try {
        const base64 = await fileToBase64(file);
        setMediaUrl(base64);
      } catch (err) {
        alert("Dosya okunamadı!");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleAddPost = () => {
    if (!title.trim()) {
      alert("Lütfen bir başlık giriniz.");
      return;
    }

    // Validation: Require either content or media (unless it's a poll)
    const hasMedia = !!mediaUrl;
    const hasContent = content.trim().length > 0;
    
    if (postType === PostType.POLL && pollOptions.filter(o => o.trim()).length < 2) {
      alert("Lütfen en az 2 anket seçeneği giriniz.");
      return;
    }

    if (!hasMedia && !hasContent && postType !== PostType.POLL) {
      alert("Lütfen bir açıklama yazın veya resim/video seçin.");
      return;
    }

    setIsProcessing(true);

    const newPost: Post = {
      id: Date.now().toString(),
      type: postType,
      title: title.trim(),
      content: content.trim(),
      mediaUrl: (postType === PostType.IMAGE || postType === PostType.VIDEO) ? mediaUrl : undefined,
      pollOptions: postType === PostType.POLL ? pollOptions.filter(o => o.trim()).map((o, idx) => ({ id: idx.toString(), text: o.trim(), votes: 0 })) : undefined,
      createdAt: Date.now(),
      author: "Dernek Yönetimi"
    };

    try {
      const postsStr = localStorage.getItem('yb_posts') || '[]';
      let posts = JSON.parse(postsStr);
      posts.unshift(newPost);
      
      // Attempt to save. If fails, remove oldest post and retry once.
      try {
        localStorage.setItem('yb_posts', JSON.stringify(posts));
      } catch (e) {
        console.warn("Storage full, clearing oldest post...");
        if (posts.length > 5) {
          posts.pop();
          localStorage.setItem('yb_posts', JSON.stringify(posts));
        } else {
          throw e;
        }
      }
      
      onPostAdded();
    } catch (err) {
      alert("Paylaşım yapılamadı! Tarayıcı hafızası dolmuş olabilir. Lütfen daha küçük bir resim deneyin.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6 animate-in slide-in-from-bottom duration-300">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold mb-5 text-gray-800">Duyuru ve Paylaşım</h2>
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 hide-scrollbar">
          {[PostType.TEXT, PostType.IMAGE, PostType.VIDEO, PostType.POLL].map((type) => (
            <button
              key={type}
              onClick={() => {
                setPostType(type);
                setMediaUrl('');
              }}
              className={`px-5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border-2 ${postType === type ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-100 text-gray-500'}`}
            >
              {type === PostType.TEXT && 'Sadece Yazı'}
              {type === PostType.IMAGE && 'Resimli'}
              {type === PostType.VIDEO && 'Videolu'}
              {type === PostType.POLL && 'Anket'}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Başlık (Zorunlu)"
            className="w-full p-4 border-2 border-gray-50 rounded-2xl focus:border-green-500 outline-none bg-gray-50 text-sm font-semibold"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Açıklama veya mesajınız (İsteğe bağlı)..."
            rows={3}
            className="w-full p-4 border-2 border-gray-50 rounded-2xl focus:border-green-500 outline-none bg-gray-50 text-sm resize-none"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {(postType === PostType.IMAGE || postType === PostType.VIDEO) && (
            <div className="relative">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept={postType === PostType.IMAGE ? "image/*" : "video/*"}
                className="hidden"
              />
              {mediaUrl ? (
                <div className="relative group rounded-2xl overflow-hidden border-2 border-green-200">
                  {postType === PostType.IMAGE ? (
                    <img src={mediaUrl} alt="Preview" className="w-full h-48 object-cover" />
                  ) : (
                    <video src={mediaUrl} className="w-full h-48 object-cover bg-black" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white text-gray-800 px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      Değiştir
                    </button>
                    <button 
                      onClick={() => {
                        setMediaUrl('');
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="w-full border-2 border-dashed border-gray-200 py-10 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-green-300 hover:bg-green-50 transition-all"
                >
                  {isProcessing ? (
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-2"></div>
                  ) : (
                    <Icons.Camera size={32} className="mb-2 text-green-600" />
                  )}
                  <span className="text-xs font-bold">
                    {isProcessing ? "Yükleniyor..." : (postType === PostType.IMAGE ? "Görsel Seç" : "Video Seç")}
                  </span>
                  <span className="text-[10px] mt-1">(Max: 2MB)</span>
                </button>
              )}
            </div>
          )}

          {postType === PostType.POLL && (
            <div className="space-y-2">
              {pollOptions.map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  placeholder={`Seçenek ${idx + 1}`}
                  className="w-full p-3 border-2 border-gray-50 rounded-xl text-sm bg-gray-50 outline-none focus:border-green-200"
                  value={opt}
                  onChange={(e) => {
                    const news = [...pollOptions];
                    news[idx] = e.target.value;
                    setPollOptions(news);
                  }}
                />
              ))}
              <button 
                onClick={() => setPollOptions([...pollOptions, ''])}
                className="text-green-600 text-xs font-bold"
              >
                + Seçenek Ekle
              </button>
            </div>
          )}

          <button
            onClick={handleAddPost}
            disabled={isProcessing || !title.trim()}
            className={`w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-green-100 transition-all active:scale-[0.98] ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isProcessing ? "Lütfen Bekleyin..." : "Hemen Paylaş"}
          </button>
        </div>
      </div>
    </div>
  );
};

const MembersList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const loadUsers = useCallback(() => {
    const data = JSON.parse(localStorage.getItem('yb_users') || '[]');
    setUsers(data);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateDebt = (phone: string, amount: number) => {
    const updated = users.map(u => u.phone === phone ? { ...u, debt: amount } : u);
    setUsers(updated);
    localStorage.setItem('yb_users', JSON.stringify(updated));
  };

  const filteredUsers = users.filter(u => 
    `${u.name} ${u.surname}`.toLowerCase().includes(searchTerm.toLowerCase()) || u.phone.includes(searchTerm)
  );

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div className="sticky top-20 z-10">
        <input
          type="text"
          placeholder="Üye adı veya telefon..."
          className="w-full p-4 border-2 border-white rounded-2xl shadow-sm focus:border-green-500 outline-none bg-white/90 backdrop-blur text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="space-y-3">
        {filteredUsers.map((user) => (
          <div key={user.phone} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={user.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} alt="" className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover" />
              <div>
                <h4 className="font-bold text-gray-800 text-sm">{user.name} {user.surname}</h4>
                <p className="text-[10px] text-gray-400">{user.phone}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[9px] font-bold text-gray-300">BORÇ</span>
              <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-xl">
                <input
                  type="number"
                  className="w-16 text-right bg-transparent text-sm font-bold text-green-700 outline-none"
                  value={user.debt}
                  onChange={(e) => updateDebt(user.phone, parseInt(e.target.value) || 0)}
                />
                <span className="text-xs font-bold text-gray-400">₺</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileScreen: React.FC<{ user: User; onLogout: () => void; onUpdatePic: (url: string) => void }> = ({ user, onLogout, onUpdatePic }) => {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Dosya çok büyük! Lütfen 2MB altında bir resim seçin.");
        return;
      }
      setIsLoading(true);
      try {
        const base64 = await fileToBase64(file);
        setPreviewUrl(base64);
        setIsPreviewing(true);
      } catch (err) {
        alert("Dosya işlenirken bir hata oluştu.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const confirmUpdate = () => {
    onUpdatePic(previewUrl);
    setIsPreviewing(false);
    setPreviewUrl('');
  };

  return (
    <div className="p-6 max-w-md mx-auto space-y-8">
      <div className="text-center">
        <div className="relative inline-block group">
          <div 
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className="w-32 h-32 rounded-full border-4 border-white shadow-xl mx-auto object-cover cursor-pointer overflow-hidden relative"
          >
            {isLoading ? (
               <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
               </div>
            ) : (
              <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
               <Icons.Camera size={24} className="text-white" />
            </div>
          </div>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 bg-green-600 text-white p-2.5 rounded-full shadow-lg border-2 border-white"
          >
            <Icons.Camera size={16} />
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>
        <h2 className="text-2xl font-bold mt-5 text-gray-800">{user.name} {user.surname}</h2>
        <p className="text-gray-400 text-sm">{user.phone}</p>
      </div>

      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 text-center space-y-3">
        <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">Cari Aidat Borcu</h3>
        <p className={`text-5xl font-black ${user.debt > 0 ? 'text-red-500' : 'text-green-600'}`}>
          {user.debt} <span className="text-2xl ml-1">₺</span>
        </p>
      </div>

      {isPreviewing && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-white p-6 rounded-[32px] shadow-2xl w-full max-w-sm animate-in zoom-in duration-300">
            <h3 className="font-bold text-center text-lg mb-6">Yeni Profil Resmi</h3>
            <div className="w-48 h-48 mx-auto rounded-full border-4 border-green-50 overflow-hidden mb-8 shadow-inner">
               <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setIsPreviewing(false)} className="flex-1 py-4 bg-gray-50 text-gray-500 rounded-2xl font-bold text-sm">İptal</button>
              <button onClick={confirmUpdate} className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-bold text-sm">Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 text-red-500 font-bold p-5 bg-red-50 rounded-[24px]">
        <Icons.LogOut size={20} />
        Oturumu Kapat
      </button>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<AppState>('FEED');
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('yb_current_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    const savedPosts = localStorage.getItem('yb_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      const defaults: Post[] = [{
        id: '1',
        type: PostType.TEXT,
        title: 'Hoş Geldiniz',
        content: 'Yeşilbük Köyü Derneği dijital platformuna hoş geldiniz.',
        createdAt: Date.now(),
        author: 'Dernek Yönetimi'
      }];
      setPosts(defaults);
      localStorage.setItem('yb_posts', JSON.stringify(defaults));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('yb_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('yb_current_user');
    setView('FEED');
  };

  const updateProfilePic = (url: string) => {
    if (!currentUser) return;
    const updated = { ...currentUser, profilePic: url };
    setCurrentUser(updated);
    localStorage.setItem('yb_current_user', JSON.stringify(updated));
    const allUsers = JSON.parse(localStorage.getItem('yb_users') || '[]');
    const newUsers = allUsers.map((u: User) => u.phone === currentUser.phone ? updated : u);
    localStorage.setItem('yb_users', JSON.stringify(newUsers));
  };

  const handleVote = (postId: string, optionId: string) => {
    const newPosts = posts.map(p => {
      if (p.id === postId && p.pollOptions) {
        return {
          ...p,
          pollOptions: p.pollOptions.map(o => o.id === optionId ? { ...o, votes: o.votes + 1 } : o)
        };
      }
      return p;
    });
    setPosts(newPosts);
    localStorage.setItem('yb_posts', JSON.stringify(newPosts));
  };

  if (!currentUser) return <AuthScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b z-40 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={LOGO_URL} alt="Logo" className="w-9 h-9 rounded-xl border" />
          <h1 className="font-black text-green-800 text-lg tracking-tight">Yeşilbük</h1>
        </div>
        {currentUser.isAdmin && (
           <div className="bg-green-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase">Yönetici</div>
        )}
      </header>

      <main className="flex-1 mb-24 overflow-y-auto">
        {view === 'FEED' && (
          <div className="p-4 max-w-2xl mx-auto space-y-4">
            {posts.map(post => <PostCard key={post.id} post={post} onVote={handleVote} />)}
          </div>
        )}
        {view === 'ADMIN' && currentUser.isAdmin && (
          <AdminPanel onPostAdded={() => {
            setPosts(JSON.parse(localStorage.getItem('yb_posts') || '[]'));
            setView('FEED');
          }} />
        )}
        {view === 'MEMBERS' && currentUser.isAdmin && <MembersList />}
        {view === 'PROFILE' && <ProfileScreen user={currentUser} onLogout={handleLogout} onUpdatePic={updateProfilePic} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex items-center justify-around py-3 pb-8 px-4 z-40 shadow-lg">
        <button onClick={() => setView('FEED')} className={`flex flex-col items-center flex-1 ${view === 'FEED' ? 'text-green-600' : 'text-gray-300'}`}>
          <Icons.Home size={22} />
          <span className="text-[9px] mt-1 font-bold uppercase">Akış</span>
        </button>
        {currentUser.isAdmin && (
          <>
            <button onClick={() => setView('ADMIN')} className={`flex flex-col items-center flex-1 ${view === 'ADMIN' ? 'text-green-600' : 'text-gray-300'}`}>
              <div className={`p-1.5 rounded-xl ${view === 'ADMIN' ? 'bg-green-600 text-white' : 'bg-gray-50'}`}><Icons.Plus size={20} /></div>
            </button>
            <button onClick={() => setView('MEMBERS')} className={`flex flex-col items-center flex-1 ${view === 'MEMBERS' ? 'text-green-600' : 'text-gray-300'}`}>
              <Icons.Users size={22} />
              <span className="text-[9px] mt-1 font-bold uppercase">Üyeler</span>
            </button>
          </>
        )}
        <button onClick={() => setView('PROFILE')} className={`flex flex-col items-center flex-1 ${view === 'PROFILE' ? 'text-green-600' : 'text-gray-300'}`}>
          <div className={`w-6 h-6 rounded-full overflow-hidden border-2 ${view === 'PROFILE' ? 'border-green-600' : 'border-transparent'}`}>
            <img src={currentUser.profilePic} alt="Me" className="w-full h-full object-cover" />
          </div>
          <span className="text-[9px] mt-1 font-bold uppercase">Profil</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
