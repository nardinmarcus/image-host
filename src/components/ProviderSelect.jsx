'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTelegram } from '@fortawesome/free-brands-svg-icons';
import { faCloud } from '@fortawesome/free-solid-svg-icons';

const options = [
  {
    id: 'tgchannel',
    title: 'Telegram 频道',
    icon: faTelegram,
    description: '发送到频道；后台删除只让本站链接失效，不删除频道原文件。',
  },
  {
    id: 'r2',
    title: '可删除托管',
    icon: faCloud,
    description: '保存在 R2 存储，可从后台彻底删除，适合需要长期管理的文件。',
  },
];

/** 存储去向：分段控件 + 当前选项的删除边界说明。 */
export default function ProviderSelect({ value, onChange }) {
  const current = options.find((option) => option.id === value) || options[0];
  const handleKeyDown = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = options.findIndex((option) => option.id === current.id);
    const next = options[(index + (event.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length];
    onChange(next.id);
    event.currentTarget.parentElement?.querySelector(`[data-id="${next.id}"]`)?.focus();
  };

  return (
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <div role="radiogroup" aria-label="文件保存位置" className="inline-flex w-full shrink-0 rounded-xl bg-slate-100 p-1 sm:w-auto">
        {options.map((option) => {
          const selected = option.id === current.id;
          return (
            <button
              key={option.id}
              data-id={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.id)}
              onKeyDown={handleKeyDown}
              className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-[13px] font-semibold sm:flex-none ${selected ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgb(15_23_42/0.12)]' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <FontAwesomeIcon icon={option.icon} className={`h-3.5 w-3.5 ${selected ? 'text-teal-600' : ''}`} />
              {option.title}
            </button>
          );
        })}
      </div>
      <p className="min-w-0 text-xs leading-5 text-slate-500" aria-live="polite">{current.description}</p>
    </div>
  );
}
