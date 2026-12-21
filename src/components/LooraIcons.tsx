import React from 'react';

type P = { size?: number; className?: string; strokeWidth?: number; color?: string };

const svgProps = (p: P) => ({
  width: p.size || 24,
  height: p.size || 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: p.color || 'currentColor',
  strokeWidth: p.strokeWidth || 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: p.className,
  'aria-hidden': true as const,
});

export const LM = {
  Mic: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <rect x="9" y="2.5" width="6" height="11.5" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path d="M12 17.5V21" />
      <path d="M8.5 21h7" />
    </svg>
  ),
  MicOff: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M9 5.5a3 3 0 0 1 5.8-1.1c.2.5.2 1 .2 1.6v5c0 .5 0 1-.1 1.4" />
      <path d="M9 8.5V10a3 3 0 0 0 4.6 2.5" />
      <path d="M5.5 11a6.5 6.5 0 0 0 10.5 5.1M18.5 11c0 1-.25 1.95-.7 2.8" />
      <path d="M12 17.5V21M8.5 21h7" />
      <path d="M3 3l18 18" />
    </svg>
  ),
  Stop: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill={p.color || 'currentColor'} stroke="none" />
    </svg>
  ),
  Speaker: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M11 5.5 6.5 9H3.5v6h3L11 18.5v-13Z" />
      <path d="M14.5 8.5a5 5 0 0 1 0 7" />
      <path d="M17.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  ),
  SpeakerOff: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M11 5.5 6.5 9H3.5v6h3L11 18.5v-13Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  ),
  Bookmark: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 17.3 6.5 21V4.5Z" />
    </svg>
  ),
  BookmarkFilled: (p: P = {}) => (
    <svg {...svgProps({ ...p, strokeWidth: 0 })} fill={p.color || 'currentColor'}>
      <path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 17.3 6.5 21V4.5Z" fill={p.color || 'currentColor'} />
    </svg>
  ),
  CheckBookmark: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="m8.5 12 2.5 2.5 4.8-5" />
    </svg>
  ),
  Chat: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 4v-4.2A2.5 2.5 0 0 1 4 13.5v-8Z" />
      <path d="M8 9h8M8 12.5h5" />
    </svg>
  ),
  Wave: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M3 10v4M7 6v12M11 3.5v17M15 7v10M19 9.5v5M22 11v2" />
    </svg>
  ),
  Keyboard: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M6.5 9h.01M10 9h.01M13.5 9h.01M17 9h.01M6.5 12.5h.01M10 12.5h.01M13.5 12.5h.01M17 12.5h.01" strokeWidth={2.4} />
      <path d="M7 15.5h10" />
    </svg>
  ),
  ChevronRight: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  ),
  ChevronLeft: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m15 5-7 7 7 7" />
    </svg>
  ),
  ChevronDown: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m5 9 7 7 7-7" />
    </svg>
  ),
  Close: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  Loop: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M12 8.5c-1.8-2.4-6-2.4-6 .8s4.2 3.2 6 .7 6-2.8 6 .4-4.2 3.1-6 .1Z" />
      <path d="M4 8c-.5 2 .5 6 4 6" stroke="none" />
    </svg>
  ),
  InfinityLoop: (p: P = {}) => (
    <svg {...svgProps({ ...p, strokeWidth: p.strokeWidth || 2.3 })}>
      <path d="M12 12c-1.8-2.6-3-3.5-4.8-3.5a3.5 3.5 0 0 0 0 7c1.8 0 3-1 4.8-3.5Zm0 0c1.8 2.5 3 3.5 4.8 3.5a3.5 3.5 0 0 0 0-7c-1.8 0-3 .9-4.8 3.5Z" />
    </svg>
  ),
  Repeat: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M4 11V8.5A3.5 3.5 0 0 1 7.5 5H20m-3-3 3 3-3 3" />
      <path d="M20 13v2.5a3.5 3.5 0 0 1-3.5 3.5H4m3-3-3 3 3 3" />
    </svg>
  ),
  Lightbulb: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1.1 2.1h4.8c.1-.9.5-1.6 1.1-2.1A6 6 0 0 0 12 3Z" />
    </svg>
  ),
  Star: (p: P = { color: '#F5B301' }) => (
    <svg {...svgProps({ ...p, strokeWidth: 0 })}>
      <path d="M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L3 9.4l6.2-.9L12 2.8z" fill={p.color || '#F5B301'} />
    </svg>
  ),
  Settings: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
  Book: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11a2 2 0 0 1 2 2v15a1.5 1.5 0 0 0-1.5-1.5h-6A1.5 1.5 0 0 1 4 17V4.5Z" transform="translate(-1 0)" />
      <path d="M20 4.5A1.5 1.5 0 0 0 18.5 3H13a2 2 0 0 0-2 2v15a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 0 20 17V4.5Z" transform="translate(0.5 0)" />
    </svg>
  ),
  Pencil: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m4 20 .8-3.8L16.5 4.5a2.1 2.1 0 0 1 3 3L7.8 19.2 4 20Z" />
      <path d="m14.5 6.5 3 3" />
    </svg>
  ),
  Quiz: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <rect x="5" y="4" width="14" height="17" rx="2.5" />
      <path d="M9 4a3 3 0 0 1 6 0" />
      <path d="m8.5 12 2 2 4.5-4.5" />
    </svg>
  ),
  Trophy: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7M9.5 18h5" />
    </svg>
  ),
  Home: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m3.5 10.5 8.5-7 8.5 7" />
      <path d="M5.5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5" />
      <path d="M10 20.5V14h4v6.5" />
    </svg>
  ),
  Sparkles: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
    </svg>
  ),
  Send: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="m3.5 11.5 17-8-5.5 17-3.5-6.5-8-2.5Z" />
      <path d="M11.5 14 20.5 3.5" />
    </svg>
  ),
  Flame: (p: P = {}) => (
    <svg {...svgProps(p)} viewBox="0 0 24 24">
      <path d="M12 2.5c.5 4.5-3.5 5.8-3.5 9.3a3.5 3.5 0 0 0 6.8 1c.5-1.5 0-3 .5-3.3 2 1.6 3.2 4 3.2 6.5a7 7 0 0 1-14 0C5 10.5 10.5 8 12 2.5Z" fill="#FF8A3D" stroke="none" />
    </svg>
  ),
  LinkIcon: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M10 14a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1 1" />
      <path d="M14 10a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1-1" />
    </svg>
  ),
  Share: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M12 15V3m0 0L8 7m4-4 4 4" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  ),
  Download: (p: P = {}) => (
    <svg {...svgProps(p)}>
      <path d="M12 3v12m0 0-4-4m4 4 4-4M5 20h14" />
    </svg>
  ),
};
