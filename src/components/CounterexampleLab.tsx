import React, { useState } from 'react';
import { Award, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { PineappleBunSvg } from './RobotIllustration';

interface CounterexampleLabProps {
  onPassCapstone: () => void;
  onSyncCode: (code: string) => void;
  onSoldChange?: (sold: number) => void;
}

export const CounterexampleLab: React.FC<CounterexampleLabProps> = ({
  onPassCapstone,
  onSyncCode,
  onSoldChange,
}) => {
  const [sold, setSold] = useState<number>(0);
  const [caughtBug, setCaughtBug] = useState<boolean>(false);

  const realStock = 6 - sold;
  const realValue = realStock * 10;

  const candAStock = 10 - sold;
  const candAValue = 6 * candAStock;

  const candBStock = 6 - sold;
  const candBValue = 10 * candBStock;

  const isDivergent = candAValue !== realValue;

  const handleSelectSold = (n: number) => {
    setSold(n);
    onSoldChange?.(n);
    const syncedCode = `price = 10
stock = 6
sold = ${n}
stock = stock - sold
print("剩余库存:", stock)
print("剩余货值:", price * stock)`;
    onSyncCode(syncedCode);

    if (n > 0 && !caughtBug) {
      setCaughtBug(true);
      onPassCapstone();
    }
  };

  return (
    <section className="visual-stage qa-lab" aria-label="第 005 集 AI 反例质检验收台">
      <div className="qa-lab__header">
        <div>
          <h3>构造一笔交易，把算出同样 60 元的假正确程序逼出原形</h3>
          <p className="qa-lab__sub">
            开张时单价 10 元、库存 6 个。改变卖出数量，观察两份 AI 候选程序的输出分叉。
          </p>
        </div>
        {caughtBug && (
          <div className="qa-unlocked" aria-live="polite">
            <Award size={17} aria-hidden="true" />
            <span>已点亮面包店验收</span>
          </div>
        )}
      </div>

      <div className="qa-controls">
        <span className="qa-controls__label">选择测试交易：</span>
        <div
          className="segmented-control"
          role="tablist"
          aria-label="选择卖出菠萝包数量"
        >
          {[0, 1, 2, 4, 6].map((n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={sold === n}
              className={sold === n ? 'is-active' : ''}
              onClick={() => handleSelectSold(n)}
            >
              {n === 0 ? '初始 0 个' : `卖出 ${n} 个`}
            </button>
          ))}
        </div>
      </div>

      <div className="qa-reality-bar">
        <div className="qa-reality-bar__left">
          <div className="qa-reality-bar__title">现实柜台预期（人工心算基准）</div>
          <div className="qa-reality-bar__math">
            剩 <strong>{realStock}</strong> 个 × 10 元/个 ={' '}
            <strong className="accent-orange">{realValue} 元</strong>
          </div>
        </div>
        <div className="tray-buns" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <PineappleBunSvg key={i} faded={i >= realStock} size={32} />
          ))}
        </div>
      </div>

      <div className="qa-compare-grid">
        <div className={`qa-card ${isDivergent ? 'qa-card--fail' : 'qa-card--tie'}`}>
          <div className="qa-card__head">
            <strong>候选程序甲（藏坑版）</strong>
            <span
              className={`qa-verdict ${
                isDivergent ? 'qa-verdict--fail' : 'qa-verdict--tie'
              }`}
            >
              {isDivergent ? (
                <>
                  <XCircle size={14} aria-hidden="true" />
                  反例抓现形
                </>
              ) : (
                <>
                  <ShieldAlert size={14} aria-hidden="true" />
                  暂时蒙混过关
                </>
              )}
            </span>
          </div>
          <pre className="qa-code">
{`price = 6    # 填反了
stock = 10   # 填反了
stock = stock - ${sold}
print(price * stock)`}
          </pre>
          <div className="qa-result">
            <div>
              账面库存 <code>{candAStock}</code> × 错价 <code>6</code>
            </div>
            <div className="qa-result__num">
              输出 <strong>{candAValue} 元</strong>
              {isDivergent && (
                <span className="diff-note">（与现实 {realValue} 元不符）</span>
              )}
            </div>
          </div>
        </div>

        <div className="qa-card qa-card--pass">
          <div className="qa-card__head">
            <strong>候选程序乙（正确版）</strong>
            <span className="qa-verdict qa-verdict--pass">
              <CheckCircle2 size={14} aria-hidden="true" />
              {isDivergent ? '通过反例检验' : '符合初始预期'}
            </span>
          </div>
          <pre className="qa-code">
{`price = 10   # 单价 10 元
stock = 6    # 库存 6 个
stock = stock - ${sold}
print(price * stock)`}
          </pre>
          <div className="qa-result">
            <div>
              账面库存 <code>{candBStock}</code> × 单价 <code>10</code>
            </div>
            <div className="qa-result__num">
              输出 <strong>{candBValue} 元</strong>
              <span className="pass-note">（与盘子完全一致）</span>
            </div>
          </div>
        </div>
      </div>

      <div className="stage-caption" aria-live="polite">
        {!isDivergent ? (
          <>
            <div className="stage-caption__headline">
              为什么开张都算 60 元，分不出谁错？
            </div>
            <p className="stage-caption__detail">
              6 × 10 和 10 × 6 碰巧相等。请切到「卖出 2 个」或「卖出 6 个」，只让数量变化，立刻看清哪一份逻辑有错。
            </p>
          </>
        ) : (
          <>
            <div className="stage-caption__headline">
              卖出 {sold} 个就是推翻程序甲的反例
            </div>
            <p className="stage-caption__detail">
              现实剩 {realStock} 个应为 {realValue} 元，程序甲却算出 {candAValue} 元。验收 AI 代码记住一句：<strong>找一个能让两种写法算出不同答案的输入。</strong>
            </p>
          </>
        )}
      </div>
    </section>
  );
};
