import React, { useState } from 'react';

const TABS = [
  { id: 'reminders', label: '提醒', icon: '⏰' },
  { id: 'greetings', label: '问候', icon: '☀️' },
];

function SettingsPanel({
  reminders,
  onAddReminder,
  onUpdateReminder,
  onRemoveReminder,
  greetings,
  onUpsertGreeting,
  onClose,
}) {
  const [tab, setTab] = useState('reminders');

  return (
    <div
      data-pet-interactive
      className="
        fixed inset-0 z-10002
        flex items-center justify-center
        bg-black/40 backdrop-blur-sm
        animate-menu-appear
      "
      onClick={onClose}
    >
      <div
        className="
          w-120 max-w-[92vw] max-h-[82vh]
          rounded-2xl
          pet-surface-strong backdrop-blur-md
          pet-shadow
          flex flex-col
          overflow-hidden
        "
        style={{ border: '1px solid var(--pet-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">⚙️</span>
            <span className="text-sm font-semibold pet-text">设置</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="
              w-7 h-7 flex items-center justify-center
              rounded-full pet-text-faint
              hover:pet-text hover:pet-surface-hover
              text-sm cursor-pointer transition-colors
            "
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="px-3 pb-2">
          <div
            className="flex gap-1 p-1 rounded-xl"
            style={{ backgroundColor: 'var(--pet-track)' }}
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`
                  flex-1 px-3 py-1.5 rounded-lg text-sm cursor-pointer transition-all
                  flex items-center justify-center gap-1.5
                  ${tab === t.id
                    ? 'pet-text font-semibold pet-shadow'
                    : 'pet-text-muted hover:pet-text'}
                `}
                style={tab === t.id ? { backgroundColor: 'var(--pet-surface-strong)' } : undefined}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-4 py-3">
          {tab === 'reminders' && (
            <RemindersTab
              reminders={reminders}
              onAdd={onAddReminder}
              onUpdate={onUpdateReminder}
              onRemove={onRemoveReminder}
            />
          )}
          {tab === 'greetings' && (
            <GreetingsTab greetings={greetings} onUpsert={onUpsertGreeting} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Atoms ---------- */

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="
        relative w-9 h-5 rounded-full transition-colors duration-200 cursor-pointer
      "
      style={{ backgroundColor: checked ? 'var(--pet-accent)' : 'var(--pet-track)' }}
    >
      <span
        className={`
          absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm
          transition-all duration-200
          ${checked ? 'left-4.5' : 'left-0.5'}
        `}
      />
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex items-center gap-3 text-xs">
      <span className="pet-text-muted w-12 shrink-0">{label}</span>
      <div className="flex-1 min-w-0 flex items-center gap-2">{children}</div>
    </label>
  );
}

const inputBase = `
  px-2.5 py-1.5 rounded-lg
  pet-text text-sm
  focus:outline-none
  transition-colors
`;

function TextInput(props) {
  return (
    <input
      {...props}
      className={`${inputBase} ${props.className || ''} flex-1`}
      style={{ backgroundColor: 'var(--pet-track)', ...(props.style || {}) }}
    />
  );
}

function NumberInput(props) {
  return (
    <input
      type="number"
      {...props}
      className={`${inputBase} ${props.className || ''} w-16 text-center`}
      style={{ backgroundColor: 'var(--pet-track)', ...(props.style || {}) }}
    />
  );
}

function TimeInput(props) {
  return (
    <input
      type="time"
      {...props}
      className={`${inputBase} ${props.className || ''}`}
      style={{ backgroundColor: 'var(--pet-track)', ...(props.style || {}) }}
    />
  );
}

function ItemCard({ icon, title, onTitleChange, toggle, onDelete, children }) {
  return (
    <div
      className="rounded-xl p-3 group transition-colors"
      style={{
        backgroundColor: 'var(--pet-surface-hover)',
        border: '1px solid var(--pet-border)',
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl shrink-0">{icon}</span>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="
            flex-1 min-w-0
            bg-transparent pet-text
            text-sm font-semibold
            focus:outline-none
            border-b border-transparent
            focus:border-current
            transition-colors
            py-0.5
          "
        />
        {toggle}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="
              ml-1 w-7 h-7 flex items-center justify-center
              rounded-full opacity-0 group-hover:opacity-100
              pet-text-faint hover:text-red-500
              hover:bg-red-500/10
              text-sm cursor-pointer transition-all
            "
            aria-label="删除"
            title="删除"
          >
            🗑
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2 pl-7">{children}</div>
    </div>
  );
}

/* ---------- Tabs ---------- */

function RemindersTab({ reminders, onAdd, onUpdate, onRemove }) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      {reminders.map((r) => (
        <ItemCard
          key={r.id}
          icon="⏰"
          title={r.label}
          onTitleChange={(v) => onUpdate(r.id, { label: v })}
          toggle={
            <Toggle
              checked={!!r.enabled}
              onChange={(v) => onUpdate(r.id, { enabled: v })}
            />
          }
          onDelete={() => onRemove(r.id)}
        >
          <Field label="间隔">
            <NumberInput
              min={1}
              value={r.intervalMin}
              onChange={(e) =>
                onUpdate(r.id, {
                  intervalMin: Math.max(1, parseInt(e.target.value, 10) || 1),
                })
              }
            />
            <span className="text-xs pet-text-muted">分钟</span>
          </Field>
          <Field label="消息">
            <TextInput
              value={r.message || ''}
              placeholder="留空则用名称"
              onChange={(e) => onUpdate(r.id, { message: e.target.value })}
            />
          </Field>
        </ItemCard>
      ))}

      {!adding ? (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="
            mt-1 w-full py-2.5 rounded-xl
            pet-text-muted hover:pet-text
            text-sm font-medium
            cursor-pointer transition-all
            border-2 border-dashed pet-border-color
            hover:border-current
          "
        >
          + 添加新提醒
        </button>
      ) : (
        <AddReminderForm
          onCancel={() => setAdding(false)}
          onSubmit={(payload) => {
            onAdd(payload);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}

function AddReminderForm({ onSubmit, onCancel }) {
  const [label, setLabel] = useState('');
  const [intervalMin, setIntervalMin] = useState(30);
  const [message, setMessage] = useState('');

  const submit = () => {
    if (!label.trim()) return;
    onSubmit({
      label: label.trim(),
      intervalMin: Math.max(1, parseInt(intervalMin, 10) || 30),
      message: message.trim(),
      enabled: true,
    });
  };

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-2 animate-menu-appear"
      style={{
        backgroundColor: 'var(--pet-surface-hover)',
        border: '1px solid var(--pet-border)',
      }}
    >
      <div className="text-[10px] pet-text-faint tracking-wider uppercase">添加新提醒</div>
      <TextInput
        autoFocus
        value={label}
        placeholder="比如「喝水」"
        onChange={(e) => setLabel(e.target.value)}
      />
      <div className="flex items-center gap-2 text-xs pet-text-muted">
        <span className="w-12 shrink-0">间隔</span>
        <NumberInput
          min={1}
          value={intervalMin}
          onChange={(e) => setIntervalMin(e.target.value)}
        />
        <span>分钟</span>
      </div>
      <Field label="消息">
        <TextInput
          value={message}
          placeholder="可选"
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <div className="flex gap-2 mt-1">
        <button
          type="button"
          onClick={onCancel}
          className="
            flex-1 py-1.5 rounded-lg
            pet-text-muted hover:pet-text
            text-sm font-medium cursor-pointer transition-colors
          "
          style={{ backgroundColor: 'var(--pet-track)' }}
        >
          取消
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!label.trim()}
          className="
            flex-1 py-1.5 rounded-lg
            text-sm font-medium
            disabled:opacity-40 disabled:cursor-not-allowed
            cursor-pointer transition-all
            hover:brightness-110
          "
          style={{
            backgroundColor: 'var(--pet-accent)',
            color: 'var(--pet-accent-text, #ffffff)',
          }}
        >
          添加
        </button>
      </div>
    </div>
  );
}

function GreetingsTab({ greetings, onUpsert }) {
  return (
    <div className="flex flex-col gap-2">
      {greetings.map((g) => (
        <ItemCard
          key={g.id}
          icon="☀️"
          title={g.label}
          onTitleChange={(v) => onUpsert({ ...g, label: v })}
          toggle={
            <Toggle
              checked={!!g.enabled}
              onChange={(v) => onUpsert({ ...g, enabled: v })}
            />
          }
        >
          <Field label="时间">
            <TimeInput
              value={g.time}
              onChange={(e) => onUpsert({ ...g, time: e.target.value })}
            />
          </Field>
          <Field label="问候">
            <TextInput
              value={g.message || ''}
              onChange={(e) => onUpsert({ ...g, message: e.target.value })}
              placeholder="留空则用名称"
            />
          </Field>
        </ItemCard>
      ))}
    </div>
  );
}

export default SettingsPanel;
