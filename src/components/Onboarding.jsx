import React from 'react';

const ONBOARDING_KEY = 'desktop-pet-onboarded';

export const hasOnboarded = () => {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === '1';
  } catch {
    return true;
  }
};

const markOnboarded = () => {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {}
};

const STEPS = [
  { icon: '🖱️', title: '右键宠物', desc: '打开菜单：喂食 / 玩耍 / 睡觉' },
  { icon: '👆', title: '点击宠物', desc: '抚摸它，心情会变好' },
  { icon: '✋', title: '拖动宠物', desc: '按住左键拖动，把它放到任何位置' },
  { icon: '🐾', title: 'Hover 查看状态', desc: '鼠标悬停可以看到饱食度/心情/精力' },
  { icon: '🥩', title: '玩耍 → 吸引注意力', desc: '宠物会追鼠标，ESC 退出' },
  { icon: '🎵', title: '玩耍 → 听音乐', desc: '把 mp3 放到音乐目录就会出现在列表' },
];

function Onboarding({ onClose }) {
  const handleClose = () => {
    markOnboarded();
    onClose();
  };

  return (
    <div
      data-pet-interactive
      className="
        fixed inset-0 z-10002
        flex items-center justify-center
        bg-black/40 backdrop-blur-sm
        animate-menu-appear
      "
      onClick={handleClose}
    >
      <div
        className="
          w-96 max-w-[90vw]
          rounded-2xl
          bg-white/95 backdrop-blur-md
          shadow-[0_20px_60px_rgba(0,0,0,0.3)]
          border border-white/40
          overflow-hidden
        "
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-6 pb-3 text-center">
          <div className="text-4xl mb-2">👋</div>
          <h2 className="text-lg font-semibold text-gray-800">欢迎来到桌宠！</h2>
          <p className="text-xs text-gray-500 mt-1">几个常用操作，记住后就可以开始养它了</p>
        </div>

        <ul className="px-4 pb-2 list-none m-0">
          {STEPS.map((s, i) => (
            <li
              key={i}
              className="
                flex items-start gap-3
                px-3 py-2.5
                rounded-lg
              "
            >
              <span className="text-2xl w-8 text-center shrink-0">{s.icon}</span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-800">{s.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{s.desc}</div>
              </div>
            </li>
          ))}
        </ul>

        <div className="p-4 border-t border-black/5">
          <button
            type="button"
            onClick={handleClose}
            className="
              w-full py-2.5
              rounded-xl
              bg-gray-900 hover:bg-black
              text-white text-sm font-medium
              transition-colors
              cursor-pointer
            "
          >
            开始养宠
          </button>
        </div>
      </div>
    </div>
  );
}

export default Onboarding;
