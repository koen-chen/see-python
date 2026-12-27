import React, { useState } from 'react';
import { Award, CheckCircle2, ShieldAlert, Sparkles, XCircle } from 'lucide-react';
import { PineappleBunSvg } from './RobotIllustration';

interface CounterexampleLabProps {
  onPassCapstone: () => void;
  onSyncCode: (code: string) => void;
}

export const CounterexampleLab: React.FC<CounterexampleLabProps> = ({
  onPassCapstone,
  onSyncCode,
}) => {
  const [sold, setSold] = useState<number>(0);
  const [caughtBug, setCaughtBug] = useState<boolean>(false);

  const realStock = 6 - sold;
  const realValue = realStock * 10;

  // Candidate A (Buggy: swapped price=6, stock=10)
  const candAStock = 10 - sold;
  const candAValue = 6 * candAStock;

  // Candidate B (Correct: price=10, stock=6)
  const candBStock = 6 - sold;
  const candBValue = 10 * candBStock;

  const isDivergent = candAValue !== realValue;

  const handleSelectSold = (n: number) => {
    setSold(n);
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
          <span className="mvp-pill">
            <Sparkles size={12} aria-hidden="true" />
            第 01 章章末 · AI 质检验收台
          </span>
          <h3>两份 AI 程序开张都算 60 元——请你构造一笔交易抓出假正确！</h3>
        </div>
        {caughtBug && (
          <div className="badge-earned" aria-live="polite">
            <Award size={18} aria-hidden="true" />
            已点亮：面包店质检官
          </div>
        )}
      </div>

      {/* Interactive Counterexample Controller */}
      <div className="qa-controls">
        <div className="qa-controls__label">
          选择本笔测试交易（单价 10 元、开张 6 个，卖出数量单独变化）：
        </div>
        <div className="qa-sold-buttons" role="group" aria-label="选择卖出菠萝包数量">
          {[0, 1, 2, 4, 6].map((n) => (
            <button
              key={n}
              type="button"
              className={`sold-btn ${sold === n ? 'is-active' : ''}`}
              onClick={() => handleSelectSold(n)}
            >
              {n === 0 ? '卖出 0 个（初始状态）' : `卖出 ${n} 个`}
            </button>
          ))}
        </div>
      </div>

      {/* Real-world expectation bar */}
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

      {/* Side-by-side Candidate A vs Candidate B */}
      <div className="qa-compare-grid">
        <div className={`qa-card ${isDivergent ? 'qa-card--fail' : 'qa-card--tie'}`}>
          <div className="qa-card__head">
            <strong>候选程序甲（AI 藏坑版）</strong>
            {isDivergent ? (
              <span className="status-tag status-tag--fail">
                <XCircle size={14} aria-hidden="true" />
                反例抓现形！
              </span>
            ) : (
              <span className="status-tag status-tag--tie">
                <ShieldAlert size={14} aria-hidden="true" />
                暂时蒙混过关
              </span>
            )}
          </div>
          <pre className="qa-code">
{`price = 6    # 写反了！
stock = 10   # 写反了！
stock = stock - ${sold}
print(price * stock)`}
          </pre>
          <div className="qa-result">
            <div>
              账面库存：<code>{candAStock}</code> × 记错单价 <code>6</code>
            </div>
            <div className="qa-result__num">
              输出：<strong>{candAValue} 元</strong>
              {isDivergent && (
                <span className="diff-note">（与现实 {realValue} 元不符！）</span>
              )}
            </div>
          </div>
        </div>

        <div className="qa-card qa-card--pass">
          <div className="qa-card__head">
            <strong>候选程序乙（正确语义版）</strong>
            <span className="status-tag status-tag--pass">
              <CheckCircle2 size={14} aria-hidden="true" />
              {isDivergent ? '通过反例检验' : '与初始预期一致'}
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
              账面库存：<code>{candBStock}</code> × 正确单价 <code>10</code>
            </div>
            <div className="qa-result__num">
              输出：<strong>{candBValue} 元</strong>
              <span className="pass-note">（与盘子严丝合缝）</span>
            </div>
          </div>
        </div>
      </div>

      <div className="stage-caption" aria-live="polite">
        {!isDivergent ? (
          <>
            <div className="stage-caption__headline">
              为什么只看初始 60 元分不出对错？
            </div>
            <p className="stage-caption__detail">
              因为 6 × 10 和 10 × 6 碰巧相等！点上面任意一个「卖出 2 个」或「卖出 6 个」，只改变数量、不改单价，立刻逼出写反含义的漏洞。
            </p>
          </>
        ) : (
          <>
            <div className="stage-caption__headline">
              漂亮！卖出 {sold} 个就是推翻程序甲的「反例」
            </div>
            <p className="stage-caption__detail">
              现实剩 {realStock} 个只值 {realValue} 元，程序甲却算出 {candAValue} 元（{sold === 6 ? '盘子都空了还记着 24 元！' : '错把数量当单价算！'}）。以后验收 AI 代码，记住：<strong>找一个能让两种写法产出不同答案的输入。</strong>
            </p>
          </>
        )}
      </div>
    </section>
  );
};
