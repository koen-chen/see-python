import React, { useEffect, useRef, useState } from 'react';
import { Film, X } from 'lucide-react';
import type { ChapterVideoMeta } from '../data/chapterVideos';

interface ChapterVideoDialogProps {
  open: boolean;
  video: ChapterVideoMeta | null;
  onClose: () => void;
}

export const ChapterVideoDialog: React.FC<ChapterVideoDialogProps> = ({
  open,
  video,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [partIdx, setPartIdx] = useState(0);

  useEffect(() => {
    setPartIdx(0);
  }, [video?.chapterId, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && video) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, video]);

  const activePart = video ? video.parts[partIdx] ?? video.parts[0] : null;
  const isPortrait = video?.aspect === '9/16';

  return (
    <dialog
      ref={dialogRef}
      className={`app-dialog app-dialog--video${isPortrait ? ' app-dialog--video-portrait' : ''}`}
      aria-labelledby="chapter-video-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {video && activePart && (
        <div className="video-theater">
          <div className="video-theater__head">
            <div className="video-theater__meta">
              <div className="video-theater__toprow">
                <span className="video-theater__badge">
                  <Film size={13} aria-hidden="true" />
                  互动动画导学 · {activePart.durationLabel}
                </span>
                {video.parts.length > 1 && (
                  <div className="video-theater__tabs" role="tablist" aria-label="上下集切换">
                    {video.parts.map((part, idx) => (
                      <button
                        key={part.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === partIdx}
                        className={`video-theater__tab${idx === partIdx ? ' is-active' : ''}`}
                        onClick={() => setPartIdx(idx)}
                      >
                        {part.tabLabel}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <h2 id="chapter-video-dialog-title">{activePart.title}</h2>
              <p>{activePart.subtitle}</p>
            </div>
            <button
              type="button"
              className="video-theater__close"
              onClick={onClose}
              aria-label="关闭动画导学"
              title="关闭 (Esc)"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={`video-theater__frame${isPortrait ? ' is-portrait' : ''}`}>
            {open && (
              <iframe
                key={activePart.src}
                src={activePart.src}
                title={activePart.title}
                allow="autoplay"
              />
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};
