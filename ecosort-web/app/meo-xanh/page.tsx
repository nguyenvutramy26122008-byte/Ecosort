'use client';

import { useMemo, useState } from 'react';
import TopBar from '@/components/layout/TopBar';
import { GREEN_TIPS, GROUP_ICONS, getTipOfTheDay, type GreenTip } from '@/constants/greenTips';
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
    const text = `EcoSort - Mẹo xanh hôm nay\n${currentTip.title}\n${currentTip.description}\n${currentTip.fact}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mẹo xanh EcoSort', text });
        return;
      } catch {
        // ignore cancelled share
      }
    }
    await navigator.clipboard.writeText(text);
    alert('Đã copy tip để bạn chia sẻ.');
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
      <TopBar title="Mẹo xanh" />
      <div className="flex-1 overflow-y-auto">
        <div className="w-full p-4 pb-24">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <p className="text-xs font-semibold opacity-80">EcoSort Green Lab</p>
            <h2 className="text-xl font-bold mt-1">Sống xanh mỗi ngày, dễ bắt đầu từ việc nhỏ</h2>
            <p className="text-sm opacity-80 mt-1">
              Tab này thay cho Loại rác trong nav. Bạn có tip theo ngày, lộ trình ủ phân và các hướng dẫn thực tế để biến phân loại rác thành thói quen.
            </p>
          </div>

          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Meo xanh tabs">
            <button
              onClick={() => setActiveTab('tips')}
              role="tab"
              aria-selected={activeTab === 'tips'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${activeTab === 'tips' ? 'bg-white text-green-600 shadow' : 'text-gray-500'}`}
            >
              💡 Tip hôm nay
            </button>
            <button
              onClick={() => setActiveTab('compost')}
              role="tab"
              aria-selected={activeTab === 'compost'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${activeTab === 'compost' ? 'bg-white text-green-600 shadow' : 'text-gray-500'}`}
            >
              ♻️ Ủ phân
            </button>
          </div>

          {activeTab === 'tips' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs opacity-80 font-medium">Tip hôm nay</p>
                    <h3 className="mt-2 text-2xl font-bold">{currentTip.title}</h3>
                    <p className="mt-2 text-sm text-green-50/95">{currentTip.description}</p>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 text-right">
                    <p className="text-xs text-green-100/80">Nhóm</p>
                    <p className="text-sm font-semibold">{GROUP_ICONS[currentTip.group]} {currentTip.group}</p>
                  </div>
                </div>
                <div className="mt-4 bg-white/10 rounded-xl p-4 text-sm">
                  {currentTip.fact}
                </div>
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => setTipIndex((tipIndex + 1) % GREEN_TIPS.length)}
                    className="flex-1 py-2 bg-white text-green-600 rounded-lg font-bold text-sm active:scale-95 transition-transform"
                  >
                    Xem tip khác
                  </button>
                  <button
                    onClick={handleShareTip}
                    className="flex-1 py-2 bg-white/15 border border-white/25 rounded-lg text-sm font-medium text-white"
                  >
                    Chia sẻ tip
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
                    <p className="text-xs text-green-700 font-medium">{GROUP_ICONS[tip.group]} {tip.group}</p>
                    <h4 className="mt-2 font-bold text-gray-900">{tip.title}</h4>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">{tip.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'compost' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-emerald-700 font-medium">Ủ phân tại nhà</p>
                    <h3 className="mt-2 text-xl font-bold text-gray-800">
                      {compostState.active ? (compostProgress.isComplete ? '🎉 Phân đã chín' : '🟡 Đang ủ') : 'Bắt đầu chu kỳ compost'}
                    </h3>
                    <p className="mt-2 text-sm text-gray-600">
                      {compostState.active
                        ? `Ngày ${Math.min(compostProgress.daysPassed, 90)}/90 - Còn ${compostProgress.daysRemaining} ngày nữa`
                        : 'Lưu local trên thiết bị. Bắt đầu một chu kỳ 90 ngày để theo dõi compost.'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-green-50 px-3 py-2 text-right">
                    <p className="text-xs text-green-700">Tiến độ</p>
                    <p className="text-2xl font-bold text-green-800">{compostProgress.progressPercent}%</p>
                  </div>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-600" style={{ width: `${compostProgress.progressPercent}%` }} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#F5F8F3] p-4">
                    <p className="text-xs text-gray-400">Bắt đầu</p>
                    <p className="mt-1 text-lg font-bold text-gray-900">
                      {compostState.startDate ? new Date(compostState.startDate).toLocaleDateString('vi-VN') : '--'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F3] p-4">
                    <p className="text-xs text-gray-400">Dự kiến chín</p>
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
                      Bắt đầu ủ phân
                    </button>
                  ) : (
                    <button
                      onClick={handleResetCompost}
                      className="flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700"
                    >
                      Reset chu kỳ
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm">
                <h4 className="text-lg font-bold text-gray-800">Việc cần làm tuần này</h4>
                <div className="mt-4 space-y-3">
                  {weeklyTasks.length === 0 ? (
                    <p className="text-sm text-gray-500">Bắt đầu chu kỳ để nhận checklist công việc mỗi tuần.</p>
                  ) : (
                    weeklyTasks.map((task) => (
                      <div key={task} className="rounded-2xl bg-[#F5F8F3] p-4 text-sm text-gray-700">
                        ☐ {task}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm">
                <h4 className="text-lg font-bold text-gray-800">Checklist thiết lập</h4>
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
