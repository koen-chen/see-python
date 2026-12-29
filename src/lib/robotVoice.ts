const STORAGE_KEY = 'see-python-voice-enabled';

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function loadVoiceEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw === '1' || raw === 'true';
  } catch {
    return true;
  }
}

export function saveVoiceEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function pickBestChineseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const zhVoices = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('zh')
  );
  if (!zhVoices.length) return null;

  const preferred = [
    /ting-?ting/i,
    /xiaoxiao/i,
    /yunjian|yunxi/i,
    /google\s*普通话/i,
    /sin-?ji|meijia/i,
    /zh-cn/i,
  ];
  for (const re of preferred) {
    const match = zhVoices.find((v) => re.test(v.name) || re.test(v.lang));
    if (match) return match;
  }
  return zhVoices[0];
}

export function formatPythonStdoutForSpeech(stdout: string): string {
  const rawLines = stdout
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length === 0) return '';

  const spokenLines = rawLines.slice(0, 6).map((line) =>
    line
      .replace(/<class 'str'>/g, '字符串类型 str')
      .replace(/<class 'int'>/g, '整数类型 int')
      .replace(/<class 'float'>/g, '小数类型 float')
      .replace(/<class 'bool'>/g, '布尔类型 bool')
      .replace(/<class 'list'>/g, '列表类型 list')
      .replace(/<class 'dict'>/g, '字典类型 dict')
      .replace(/<class 'tuple'>/g, '元组类型 tuple')
      .replace(/<class 'set'>/g, '集合类型 set')
      .replace(/<class 'NoneType'>/g, '空值 None')
      .replace(/[-=]{4,}/g, '')
      .trim()
  ).filter(Boolean);

  if (spokenLines.length === 0) return '';

  let joined = spokenLines.join('，');
  if (rawLines.length > 6) {
    joined += `，等共 ${rawLines.length} 行输出`;
  }
  if (joined.length > 180) {
    joined = `${joined.slice(0, 170)}，更多结果请看屏幕`;
  }
  return joined;
}

export function stopRobotSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors on restricted browsers
  }
}

export function speakRobotText(
  text: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void }
): boolean {
  if (!isSpeechSupported()) return false;
  const clean = text.trim();
  if (!clean) return false;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'zh-CN';
    utter.rate = 1.04;
    utter.pitch = 1.06;
    utter.volume = 1.0;

    const voice = pickBestChineseVoice();
    if (voice) utter.voice = voice;

    utter.onstart = () => callbacks?.onStart?.();
    utter.onend = () => callbacks?.onEnd?.();
    utter.onerror = () => callbacks?.onEnd?.();

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    callbacks?.onEnd?.();
    return false;
  }
}
