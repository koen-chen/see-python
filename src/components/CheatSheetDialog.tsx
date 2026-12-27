import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  COMMON_ERRORS,
  CONTAINER_MATRIX,
  OPERATOR_PRECEDENCE,
} from '../data/cheatsheet';

interface CheatSheetDialogProps {
  open: boolean;
  onClose: () => void;
  onJumpEpisode: (episodeId: number) => void;
}

export const CheatSheetDialog: React.FC<CheatSheetDialogProps> = ({
  open,
  onClose,
  onJumpEpisode,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog app-dialog--wide"
      aria-labelledby="cheatsheet-title"
      onClose={onClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className="dialog-head">
        <div>
          <p className="eyebrow">PYTHON 3 随身速查</p>
          <h1 id="cheatsheet-title" className="dialog-title">
            9 大常见报错图鉴与核心对照表
          </h1>
        </div>
        <button
          type="button"
          className="icon-close-btn"
          aria-label="关闭速查手册"
          onClick={() => dialogRef.current?.close()}
          autoFocus
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body">
        <section className="cheat-sec">
          <h2>1. 9 大常见报错一眼看懂</h2>
          <div className="error-grid">
            {COMMON_ERRORS.map((err) => (
              <div key={err.name} className="error-card">
                <div className="error-card__head">
                  <code>{err.name}</code>
                  <span>{err.zh}</span>
                </div>
                <p>
                  <strong>常见触发：</strong>
                  {err.trigger}
                </p>
                <p>
                  <strong>排查动作：</strong>
                  {err.fix}
                </p>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    onJumpEpisode(err.episodeId);
                    dialogRef.current?.close();
                  }}
                >
                  去第 {String(err.episodeId).padStart(3, '0')} 集实操
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="cheat-sec">
          <h2>2. 四大内置容器怎么选？</h2>
          <div className="table-scroll">
            <table className="lesson-table">
              <thead>
                <tr>
                  <th scope="col">类型</th>
                  <th scope="col">写法示例</th>
                  <th scope="col">顺序</th>
                  <th scope="col">可变性</th>
                  <th scope="col">典型场景</th>
                </tr>
              </thead>
              <tbody>
                {CONTAINER_MATRIX.map((row) => (
                  <tr key={row.typeName}>
                    <td>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => {
                          onJumpEpisode(row.episodeId);
                          dialogRef.current?.close();
                        }}
                      >
                        <strong>{row.typeName}</strong>
                      </button>
                    </td>
                    <td>
                      <code className="inline-code">{row.syntax}</code>
                    </td>
                    <td>{row.ordered}</td>
                    <td>{row.mutable}</td>
                    <td>{row.useCase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cheat-sec">
          <h2>3. 运算符优先级速查（从高到低）</h2>
          <div className="table-scroll">
            <table className="lesson-table">
              <thead>
                <tr>
                  <th scope="col">优先级</th>
                  <th scope="col">运算符</th>
                  <th scope="col">说明</th>
                </tr>
              </thead>
              <tbody>
                {OPERATOR_PRECEDENCE.map((row) => (
                  <tr key={row.level}>
                    <td>{row.level}</td>
                    <td>
                      <code className="inline-code">{row.ops}</code>
                    </td>
                    <td>{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </dialog>
  );
};
