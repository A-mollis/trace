import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface TapData {
  id: string;
  user_id: string;
  button_id: string;
  tapped_at: string;
  date: string;
  hour: number;
}

const BUTTON_LABELS: Record<string, string> = {
  relieved: '少し安心した',
  confused: 'まだ迷っている',
  understand: 'これ、わかる',
  cleared: '頭が整った',
  here: 'ここにいる',
};

const ADMIN_KEY_STORAGE = 'trace_admin_key';

async function verifyAdminPassword(password: string): Promise<boolean> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  
  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/admin_settings?key=eq.admin_password&select=value`,
      {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
        },
      }
    );
    
    if (!response.ok) return false;
    
    const data = await response.json();
    if (!data || data.length === 0) return false;
    
    return data[0].value === password;
  } catch {
    return false;
  }
}

function AdminAuth({ onAuth }: { onAuth: () => void }) {
  const [key, setKey] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const isValid = await verifyAdminPassword(key);
    
    if (isValid) {
      localStorage.setItem(ADMIN_KEY_STORAGE, key);
      onAuth();
    } else {
      setError(true);
    }
    setLoading(false);
  }, [key, onAuth]);

  return (
    <main className="min-h-dvh bg-white flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-xs">
        <h1 className="text-2xl font-medium text-center text-gray-900 mb-3">
          管理画面
        </h1>
        <p className="text-center text-gray-500 text-base mb-10">
          パスワードを入力してください
        </p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="password"
            value={key}
            onChange={(e) => {
              setKey(e.target.value);
              setError(false);
            }}
            placeholder="パスワード"
            className="w-full py-4 px-5 rounded-xl bg-black text-white border-0 outline-none focus:ring-2 focus:ring-gray-400 text-lg placeholder-gray-500"
            autoFocus
            disabled={loading}
          />
          {error && (
            <div className="text-base text-center text-red-500">
              認証に失敗しました
            </div>
          )}
          <button
            type="submit"
            className="w-full py-4 px-5 rounded-xl text-lg font-medium text-white bg-black hover:bg-gray-900 transition-colors"
            disabled={loading}
          >
            {loading ? '確認中...' : 'ログイン'}
          </button>
        </form>
      </div>
    </main>
  );
}

function AdminDashboard() {
  const [taps, setTaps] = useState<TapData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTaps = async () => {
      const { data, error } = await supabase
        .from('taps')
        .select('*')
        .order('tapped_at', { ascending: false });

      if (!error && data) {
        setTaps(data as TapData[]);
      }
      setLoading(false);
    };

    fetchTaps();
  }, []);

  const dailyStats = useMemo(() => {
    const byDate: Record<string, { taps: TapData[]; users: Set<string> }> = {};

    taps.forEach((tap) => {
      if (!byDate[tap.date]) {
        byDate[tap.date] = { taps: [], users: new Set() };
      }
      byDate[tap.date].taps.push(tap);
      byDate[tap.date].users.add(tap.user_id);
    });

    return Object.entries(byDate)
      .map(([date, data]) => {
        const buttons: Record<string, number> = {};
        data.taps.forEach((tap) => {
          buttons[tap.button_id] = (buttons[tap.button_id] || 0) + 1;
        });

        return {
          date,
          total: data.taps.length,
          uniqueUsers: data.users.size,
          buttons,
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [taps]);

  const hourlyHeatmap = useMemo(() => {
    const byHour: Record<number, number> = {};
    for (let i = 0; i < 24; i++) {
      byHour[i] = 0;
    }

    taps.forEach((tap) => {
      byHour[tap.hour] = (byHour[tap.hour] || 0) + 1;
    });

    // Group into 4-hour blocks for better mobile display? No, per spec "0-1 = 10 taps"
    // We will list them vertically or in a list view for clarity
    return Object.entries(byHour).map(([hour, count]) => ({
      hour: parseInt(hour),
      count,
    }));
  }, [taps]);

  const totalTaps = taps.length;
  const totalUU = useMemo(() => new Set(taps.map((t) => t.user_id)).size, [taps]);

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_KEY_STORAGE);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-white flex items-center justify-center">
        <div className="text-gray-500 text-lg">読込中...</div>
      </div>
    );
  }

  return (
    <main className="min-h-dvh bg-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header - Fixed font size for mobile */}
        <div className="flex justify-between items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900 leading-tight">管理ダッシュボード</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-black text-white hover:bg-gray-900 transition-colors whitespace-nowrap"
          >
            ログアウト
          </button>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-2 gap-4">
          <div className="admin-card">
            <div className="admin-stat-value">{totalTaps}</div>
            <div className="admin-stat-label">総タップ数</div>
          </div>
          <div className="admin-card">
            <div className="admin-stat-value">{totalUU}</div>
            <div className="admin-stat-label">ユニークユーザー</div>
          </div>
        </section>

        {/* Daily Stats */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">日次レポート</h2>
          <div className="space-y-4">
            {dailyStats.length === 0 ? (
              <div className="text-gray-500 text-base text-center py-10">データなし</div>
            ) : (
              dailyStats.map((day) => {
                const maxButtonCount = Math.max(...Object.values(day.buttons), 1);
                
                return (
                  <div key={day.date} className="day-card">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-white">{day.date}</span>
                      <span className="text-sm text-gray-400">
                        {day.total}件 / {day.uniqueUsers}UU
                      </span>
                    </div>
                    <div className="space-y-3">
                      {Object.entries(day.buttons)
                        .sort(([, a], [, b]) => b - a)
                        .map(([buttonId, count]) => (
                          <div key={buttonId} className="flex items-center justify-between">
                            <div className="text-sm text-gray-300 w-32 truncate">
                              {BUTTON_LABELS[buttonId] || buttonId}
                            </div>
                            <div className="flex-1 mx-3 h-2 bg-gray-900 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-white transition-all duration-500" 
                                style={{ width: `${(count / maxButtonCount) * 100}%` }}
                              />
                            </div>
                            <div className="text-sm font-bold text-white w-12 text-right">
                              {count}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Hourly Heatmap - Redesigned as List */}
        <section className="admin-card">
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-lg font-bold text-white">時間帯別 (24時間表記)</h2>
          </div>
          
          <div className="space-y-2">
            {hourlyHeatmap.map(({ hour, count }) => {
              // Only show hours with activity or specific intervals if sparse?
              // Request says "0-1 = 10 taps" format
              const nextHour = hour + 1;
              const intensity = count > 0 ? Math.min(count / 5, 1) : 0;
              
              return (
                <div key={hour} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                  <div className="text-base text-gray-300 w-24">
                    {hour}:00 - {nextHour}:00
                  </div>
                  <div className="flex-1 mx-4 h-2 bg-gray-900 rounded-full overflow-hidden">
                     <div 
                       className="h-full bg-white transition-all duration-500" 
                       style={{ width: `${Math.min((count / (Math.max(...hourlyHeatmap.map(h => h.count)) || 1)) * 100, 100)}%` }}
                     />
                  </div>
                  <div className="text-base font-bold text-white w-16 text-right">
                    {count} <span className="text-xs font-normal text-gray-500">件</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedKey = localStorage.getItem(ADMIN_KEY_STORAGE);
      if (!storedKey) {
        setChecking(false);
        return;
      }

      const isValid = await verifyAdminPassword(storedKey);
      
      if (isValid) {
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem(ADMIN_KEY_STORAGE);
      }
      setChecking(false);
    };

    checkAuth();
  }, []);

  if (checking) {
    return (
      <div className="min-h-dvh bg-white" />
    );
  }

  if (!isAuthenticated) {
    return <AdminAuth onAuth={() => setIsAuthenticated(true)} />;
  }

  return <AdminDashboard />;
}
