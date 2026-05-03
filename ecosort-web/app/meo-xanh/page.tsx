'use client';

import { useMemo, useState } from 'react';
import TopBar from '@/components/layout/TopBar';
import { GREEN_TIPS, getTipOfTheDay, type GreenTip } from '@/constants/greenTips';
import {
  COMPOST_CHECKLIST,
  getCompostProgress,
  getCompostState,
  getWeeklyCompostTasks,
  resetCompost,
  startCompost,
  toggleChecklistItem,
  type CompostState,
} from '@/services/compostService';

type MeoXanhTab = 'tips' | 'compost';

export default function MeoXanhPage() {
  const [activeTab, setActiveTab] = useState<MeoXanhTab>('tips');
  const [tipIndex, setTipIndex] = useState(() => {
    const todayTip = getTipOfTheDay();
    const todayIndex = GREEN_TIPS.findIndex((tip) => tip.id === todayTip.id);
    return todayIndex >= 0 ? todayIndex : 0;
  });
  const [compostState, setCompostState] = useState<CompostState>(() => getCompostState());

  const currentTip: GreenTip = GREEN_TIPS[tipIndex] ?? GREEN_TIPS[0];
  const compostProgress = useMemo(() => getCompostProgress(compostState), [compostState]);
  const weeklyTasks = useMemo(() => getWeeklyCompostTasks(compostState), [compostState]);

  const handleShareTip = async () => {
    const text = `EcoSort - Meo xanh hom nay\n${currentTip.title}\n${currentTip.description}\n${currentTip.fact}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Meo xanh EcoSort', text });
        return;
      } catch {
        // ignore cancelled share
      }
    }
    await navigator.clipboard.writeText(text);
    alert('Da copy tip de ban chia se.');
  };

  const handleStartCompost = () => {
    setCompostState(startCompost());
  };

  const handleResetCompost = () => {
    setCompostState(resetCompost());
  };

  const handleToggleChecklist = (id: string) => {
    setCompostState(toggleChecklistItem(id));
  };

  return (
    <>
      <TopBar title="Meo xanh" />
      <div className="flex-1 overflow-y-auto bg-[#F6F8F4]">
        <div className="mx-auto w-full max-w-3xl p-4 pb-24">
          <div className="mb-6 overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#dcfce7_0%,#bbf7d0_38%,#166534_100%)] p-5 text-gray-900 shadow-lg">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-green-800">EcoSort Green Lab</p>
            <h2 className="mt-2 text-3xl font-black text-[#14532D]">Song xanh moi ngay, de bat dau tu viec nho</h2>
            <p className="mt-2 max-w-2xl text-sm text-green-900/80">
              Tab nay thay cho Loai rac trong nav. Ban co tip theo ngay, lo trinh u phan va cac huong dan thuc te de bien phan loai rac thanh thoi quen.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-white p-1 shadow-sm" role="tablist" aria-label="Meo xanh tabs">
            <button
              onClick={() => setActiveTab('tips')}
              role="tab"
              aria-selected={activeTab === 'tips'}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${activeTab === 'tips' ? 'bg-green-600 text-white shadow' : 'text-gray-600'}`}
            >
              💡 Tip hom nay
            </button>
            <button
              onClick={() => setActiveTab('compost')}
              role="tab"
              aria-selected={activeTab === 'compost'}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${activeTab === 'compost' ? 'bg-green-600 text-white shadow' : 'text-gray-600'}`}
            >
              ♻️ U phan
            </button>
          </div>

          {activeTab === 'tips' && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#166534] to-[#22C55E] p-5 text-white shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-green-100">Tip hom nay</p>
                    <h3 className="mt-2 text-3xl font-black">{currentTip.title}</h3>
                    <p className="mt-2 text-sm text-green-50/95">{currentTip.description}</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
                    <p className="text-xs text-green-100/80">Nhom</p>
                    <p className="text-sm font-semibold">{currentTip.group}</p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl bg-white/12 p-4 text-sm text-green-50 backdrop-blur-sm">
                  {currentTip.fact}
                </div>
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => setTipIndex((tipIndex + 1) % GREEN_TIPS.length)}
                    className="flex-1 rounded-full bg-white px-4 py-3 text-sm font-semibold text-green-700"
                  >
                    Xem tip khac
                  </button>
                  <button
                    onClick={handleShareTip}
                    className="flex-1 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
                  >
                    Chia se tip
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {GREEN_TIPS.slice(0, 12).map((tip) => (
                  <button
                    key={tip.id}
                    onClick={() => setTipIndex(tip.id - 1)}
                    className={`rounded-2xl p-4 text-left shadow-sm transition ${
                      tip.id === currentTip.id ? 'bg-green-50 ring-2 ring-green-300' : 'bg-white'
                    }`}
                  >
                    <p className="text-xs uppercase tracking-[0.16em] text-green-700">{tip.group}</p>
                    <h4 className="mt-2 font-bold text-gray-900">{tip.title}</h4>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">{tip.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'compost' && (
            <div className="space-y-4">
              <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-emerald-700">U phan tai nha</p>
                    <h3 className="mt-2 text-2xl font-black text-gray-900">
                      {compostState.active ? (compostProgress.isComplete ? '🎉 Phan da chin' : '🟡 Dang u') : 'Bat dau chu ky compost'}
                    </h3>
                    <p className="mt-2 text-sm text-gray-600">
                      {compostState.active
                        ? `Ngay ${Math.min(compostProgress.daysPassed, 90)}/90 - Con ${compostProgress.daysRemaining} ngay nua`
                        : 'Luu local tren thiet bi. Bat dau mot chu ky 90 ngay de theo doi compost.'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-green-50 px-3 py-2 text-right">
                    <p className="text-xs text-green-700">Tien do</p>
                    <p className="text-2xl font-black text-green-800">{compostProgress.progressPercent}%</p>
                  </div>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-600" style={{ width: `${compostProgress.progressPercent}%` }} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#F5F8F3] p-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-gray-400">Bat dau</p>
                    <p className="mt-1 text-lg font-bold text-gray-900">
                      {compostState.startDate ? new Date(compostState.startDate).toLocaleDateString('vi-VN') : '--'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F3] p-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-gray-400">Du kien chin</p>
                    <p className="mt-1 text-lg font-bold text-gray-900">
                      {compostState.startDate
                        ? new Date(compostState.startDate + 90 * 86400000).toLocaleDateString('vi-VN')
                        : '--'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex gap-3">
                  {!compostState.active ? (
                    <button
                      onClick={handleStartCompost}
                      className="flex-1 rounded-full bg-green-600 px-4 py-3 text-sm font-semibold text-white"
                    >
                      Bat dau u phan
                    </button>
                  ) : (
                    <button
                      onClick={handleResetCompost}
                      className="flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700"
                    >
                      Reset chu ky
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <h4 className="text-lg font-bold text-gray-900">Viec can lam tuan nay</h4>
                <div className="mt-4 space-y-3">
                  {weeklyTasks.length === 0 ? (
                    <p className="text-sm text-gray-500">Bat dau chu ky de nhan checklist cong viec moi tuan.</p>
                  ) : (
                    weeklyTasks.map((task) => (
                      <div key={task} className="rounded-2xl bg-[#F5F8F3] p-4 text-sm text-gray-700">
                        ☐ {task}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <h4 className="text-lg font-bold text-gray-900">Checklist thiet lap</h4>
                <div className="mt-4 space-y-2">
                  {COMPOST_CHECKLIST.map((item) => {
                    const checked = compostState.completedChecklistIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleToggleChecklist(item.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left ${
                          checked ? 'bg-green-50 text-green-800' : 'bg-[#F8FAF7] text-gray-700'
                        }`}
                      >
                        <span className="text-lg">{checked ? '✅' : '☐'}</span>
                        <span className="text-sm font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
