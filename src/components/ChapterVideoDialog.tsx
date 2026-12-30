import React, { useEffect, useRef } from 'react';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && video) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, video]);

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog app-dialog--video"
      aria-labelledby="chapter-video-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {video && (
        <div className="video-theater">
          <div className="video-theater__head">
            <div className="video-theater__meta">
              <span className="video-theater__badge">
                <Film size={13} aria-hidden="true" />
                互动动画导学 · {video.durationLabel}
              </span>
              <h2 id="chapter-video-dialog-title">{video.title}</h2>
              <p>{video.subtitle}</p>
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

          <div className="video-theater__frame">
            {open && (
              <iframe
                key={video.src}
                src={video.src}
                title={video.title}
                allow="autoplay"
              />
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};
