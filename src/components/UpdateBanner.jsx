import React from 'react';

function UpdateBanner({ status, info, progress, error, currentVersion, onInstall, onDismiss, onCheck }) {
  // 只在这几种状态显示
  const visible = ['downloading', 'downloaded', 'error', 'checking', 'not-available'].includes(status);
  if (!visible) return null;

  let icon = '⬇️';
  let title = '';
  let detail = '';
  let primary = null;

  if (status === 'checking') {
    icon = '🔍';
    title = '正在检查更新…';
    detail = `当前版本 v${currentVersion}`;
  } else if (status === 'downloading') {
    icon = '⬇️';
    title = `下载新版本 v${info?.version || ''}`;
    const pct = progress?.percent != null ? Math.floor(progress.percent) : null;
    detail = pct != null ? `${pct}%` : '准备中…';
  } else if (status === 'downloaded') {
    icon = '✨';
    title = `新版本 v${info?.version || ''} 已就绪`;
    detail = '点击立即重启完成更新';
    primary = { label: '立即重启', onClick: onInstall };
  } else if (status === 'not-available') {
    icon = '✅';
    title = '已是最新版本';
    detail = `v${currentVersion}`;
  } else if (status === 'error') {
    icon = '⚠️';
    title = '更新失败';
    detail = error || '未知错误';
    primary = { label: '重试', onClick: onCheck };
  }

  return (
    <div
      data-pet-interactive
      className="
        fixed bottom-4 left-1/2 -translate-x-1/2 z-10002
        min-w-72 max-w-96
        rounded-2xl
        pet-surface-strong backdrop-blur-md
        pet-shadow
        animate-menu-appear
      "
      style={{ border: '1px solid var(--pet-border)' }}
    >
      <div className="flex items-start gap-3 p-3">
        <span className="text-2xl shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold pet-text">{title}</div>
          <div className="text-xs pet-text-muted mt-0.5">{detail}</div>
          {status === 'downloading' && progress?.percent != null && (
            <div className="mt-2 h-1 rounded-full pet-track-bg overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${Math.min(100, Math.max(0, progress.percent))}%`,
                  backgroundColor: 'var(--pet-accent)',
                }}
              />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 shrink-0">
          {primary && (
            <button
              type="button"
              onClick={primary.onClick}
              className="
                px-3 py-1 rounded-lg
                text-xs font-medium
                cursor-pointer transition-all
                hover:brightness-110
              "
              style={{
                backgroundColor: 'var(--pet-accent)',
                color: 'var(--pet-accent-text, #ffffff)',
              }}
            >
              {primary.label}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="
              px-3 py-1 rounded-lg
              text-xs pet-text-muted hover:pet-text
              cursor-pointer transition-colors
            "
          >
            稍后
          </button>
        </div>
      </div>
    </div>
  );
}

export default UpdateBanner;
