import type { ChapterSceneProps as Props } from './Stage1Scenes2D';
import {
  parsePyListItems as items,
  parsePyDictPairs as pairs,
  stripQuotes as uq,
} from './SceneStageShell2D';

export function trim(s: unknown, n: number) {
  let out = '',
    width = 0;
  for (const c of String(s ?? '')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20e3]/gu, '')
    .replace(/\s+/g, ' ')) {
    width += c.charCodeAt(0) > 255 ? 2 : 1;
    if (width > n) return out + '…';
    out += c;
  }
  return out;
}
const fields = (s: string): Record<string, string> =>
  Object.fromEntries(pairs(s).map(({ key, val }) => [key, uq(val)]));
function read(p: Props) {
  const { episodeId: e, liveRun: r } = p,
    code = p.ranCode.replace(/^[ \t]*#.*$/gm, '');
  const trace = r?.trace?.at(-1);
  const vars = r?.vars.length ? r.vars : (trace?.vars ?? []);
  const lines = (r?.stdout || trace?.stdout || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const last = lines.at(-1) ?? '';
  const get = (name: string) => uq(vars.find((x) => x.name === name)?.value ?? '');
  const error =
    r && !r.ok
      ? (r.stderr || (r as { error?: string }).error || r.caughtException || 'FAULT')
          .toString()
          .trim()
          .split('\n')
          .at(-1)!
      : '';
  return { r, e, code, vars, lines, last, get, error };
}
export function transit(p: Props) {
  const { e, r, code, get, last, lines } = read(p);
  const demo = ['show_fare', 'print_ticket', 'calc_fare', 'record_sale', 'checkout_group'][e - 46];
  const defs = Array.from(
    code.replace(/\n+/g, '\n').matchAll(/def\s+(\w+)\s*\(([^)]*)\).*?:([^\n]*(?:\n[ \t]+[^\n]*)*)/g),
  );
  const calls = Array.from(code.matchAll(/(?:([\w, ]+?)\s*=\s*)?(\w+)\(([^()\n]*)\)/g)).filter(
    (m) => defs.some((d) => d[1] === m[2]) && !code.slice(0, m.index).endsWith('def '),
  );
  const call = calls.at(-1),
    def = defs.find((d) => d[1] === call?.[2]) ?? defs.at(-1);
  const name = def?.[1] ?? (r ? '—' : demo);
  const args = items('(' + (call?.[3] ?? '') + ')');
  const pins = def
    ? def[2]
        .split(',')
        .map((s, i) => {
          const key = s.trim().split('=')[0];
          const arg = args.find((a) => a.startsWith(key + '=')) ?? args[i];
          return !arg || key.startsWith('*') ? s.trim() : arg.includes('=') ? arg : key + '=' + uq(arg);
        })
        .filter(Boolean)
    : [
        ['station=海滨公园', 'km=12'],
        ['km=6', 'count=2', '学生票'],
        ['km=5', 'base=3'],
        ['total=3', 'new=2'],
        ['*kms', '**options'],
      ][e - 46];
  const saved = call?.[1]
    ?.split(',')
    .map((k) => get(k.trim()))
    .filter(Boolean)
    .join(' ');
  const result = saved || last.split(/[:：]/).at(-1)?.trim() || '';
  const ghost = r
    ? result === 'None' ||
      (!saved && /return\s+None\b/.test(def?.[3] ?? '')) ||
      !(/\breturn\s+[^#\n]/.test(def?.[3] ?? '') || (!def && result && !/print\s*\(/.test(code)))
    : e < 48;
  const display = r
    ? ((ghost ? [...lines].reverse() : lines).find((x) => !x.endsWith('None')) ?? result)
    : [
        '海滨公园  ·  票价 15 元',
        '学生票  ×  2',
        '屏幕显示票价  8',
        'tickets_sold = 5',
        'GROUP  /  3 PAX',
      ][e - 46];
  return {
    name,
    pins,
    ghost,
    display,
    value: ghost
      ? 'None'
      : r
        ? (/^\d+(\.\d+)?$/.test(result) && /fare|price|checkout/.test(name) ? '¥ ' : '') +
          (result || '—')
        : ['', '', '¥ 8.0', '5', '¥ 21.6'][e - 46],
  };
}
export function bench(p: Props) {
  const { r, e, code, lines, last, vars, error } = read(p);
  const mods = new Map<string, string>();
  for (const m of code.matchAll(/^\s*(?:from\s+([\w.]+)\s+)?import\s+([^#\n]+)/gm)) {
    for (const entry of m[2].split(',')) {
      const [name, alias] = entry.trim().split(/\s+as\s+/);
      mods.set(m[1] || name, alias ? 'as ' + alias : m[1] ? 'from ' + m[1] : 'import');
    }
  }
  if (!r)
    for (const k of [
      ['math', 'random'],
      ['__main__'],
      ['math', 'random', 'os'],
      ['datetime'],
      ['venv', 'sys'],
    ][e - 51])
      mods.set(k, k === 'datetime' ? 'as dt' : 'import');
  if (e === 55 || e === 52 || code.includes('__main__'))
    mods.set(e === 55 ? 'venv' : '__main__', 'isolated');
  const active =
    (!r && e === 53
      ? 'random'
      : !r && e === 51
        ? 'math'
        : mods.has('math') && mods.has('statistics')
          ? 'math'
          : Array.from(mods.keys()).at(-1)) ?? '—';
  const value = r
    ? active === 'math' && mods.has('statistics')
      ? lines[0]?.split(/[:：]/).at(-1)?.trim() || '—'
      : active === 'random' && last.includes('[')
        ? lines
            .find((x) => !x.includes('['))
            ?.split(/[:：]/)
            .at(-1)
            ?.trim() || last
        : active === 'os'
          ? vars.find((v) => v.name === 'filename')?.value || last
          : last.split(/[：:] +/).at(-1) || vars.at(-1)?.value || '—'
    : ['3.1416', 'ON', '5', '14:28:06', '3.12'][e - 51];
  const time = last.match(/(\d\d?):(\d\d)(?::\d\d)?/)?.[0] ?? value;
  return {
    active,
    mods: [active, ...Array.from(mods.keys()).filter((k) => k !== active)]
      .slice(0, 3)
      .map((k) => [k, mods.get(k)]),
    value: active === 'datetime' ? time : value,
    logs: r
      ? [...lines, ...(error ? [error] : [])].slice(-2)
      : [
          ['math.pi    3.1416', 'sqrt(16)   4.0'],
          ['calc_paint_cans(10)', '3 罐'],
          ['random.randint(1, 6)', '5'],
          ['2026-02-25', '14:28:06'],
          ['requirements.txt', 'Python 3.12'],
        ][e - 51],
    chips: Array.from(code.matchAll(/[\w-]+==[\w.]+/g), (m) => m[0]),
  };
}
export function archive(p: Props) {
  const { r, e, code, vars, lines } = read(p);
  const path =
    vars
      .filter((v) => v.pyType.endsWith('Path') && /\.\w+['"]/.test(v.value))
      .at(-1)
      ?.value.match(/['"](.+)['"]/)?.[1] ??
    Array.from(code.matchAll(/["']([^"'\n]*\.(?:csv|txt|json|log|md))["']/g)).at(-1)?.[1] ??
    [
      'archives/notes.txt',
      'data/borrow_log.txt',
      'data/books.csv',
      'data/card.json',
      'backup/state.json',
    ][e - 61];
  const mode =
    Array.from(code.matchAll(/open\([^\n]*?["']([rwa])[^"']*["']|\.(write_text|read_text)\(/g))
      .map((m) => m[1] ?? m[2][0])
      .at(-1) ?? (e === 62 ? 'a' : 'r');
  const safe = e === 65 && (!r || !!r.caughtException || /恢复|默认|损坏|备份/.test(lines.join('')));
  const csv = path.endsWith('.csv'),
    json = path.endsWith('.json');
  const records = vars
    .find((v) => v.listPreview?.entries[0]?.startsWith('{'))
    ?.listPreview?.entries.map(fields);
  const writes = Array.from(code.matchAll(/\.write(?:_text)?\(\s*((?:["'][^"']*["']\s*)+)/g), (m) =>
    Array.from(m[1].matchAll(/["']([^"']*)["']/g), (v) => v[1]).join(''),
  )
    .join('')
    .split('\\n')
    .filter(Boolean);
  const rows = (lines.some((s) => s.includes(',')) ? lines : writes)
    .filter((s) => s.includes(',') && !s.includes('{'))
    .map((s) => s.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(uq));
  const dict =
    vars.filter((v) => v.pyType === 'dict').at(-1)?.value ?? lines.at(-1)?.match(/\{.*\}/)?.[0] ?? '';
  const table = !r
    ? [
        ['book_id', 'title', 'copies', 'price'],
        ['B01', '小王子', '5', '32.50'],
        ['B02', '三体', '3', '58.00'],
        ['B03', '红楼梦', '4', '45.00'],
      ]
    : records?.length
      ? [Object.keys(records[0]), ...records.map(Object.values)]
      : rows;
  const tree = Object.entries(
    r
      ? fields(dict)
      : { library: '图书馆', borrowed_count: '0', books: '[小王子, 三体]', available: 'True' },
  );
  const text = r
    ? writes.length && mode !== 'r'
      ? writes
      : lines.length
        ? lines
        : writes
    : ['借书    小王子', '借书    三体', '还书    小王子'];
  return { path: path.split('/').slice(-2).join('  /  '), mode, safe, csv, json, table, tree, text };
}
export function mobility(p: Props) {
  const { r, e, code, vars, last, lines } = read(p);
  const classes = Array.from(code.matchAll(/class\s+(\w+)(?:\((\w+)\))?/g));
  const cls = classes.find((m) => m[2]) ?? classes[0];
  const bikes = vars.flatMap((v) => {
    const f = fields(v.value.match(/\{.*\}/)?.[0] ?? '');
    if (!('battery' in f || 'bike_id' in f)) return [];
    const first = r?.trace?.flatMap((step) => step.vars.filter((x) => x.name === v.name))[0];
    const from = Number(fields(first?.value.match(/\{.*\}/)?.[0] ?? '').battery);
    return [
      {
        id: f.bike_id ?? f.id ?? v.name,
        from: Number.isFinite(from) ? from : 0,
        charge: Number(f.battery),
        locked: (f.is_locked ?? f.locked) !== 'False',
      },
    ];
  });
  if (!bikes.length && r)
    for (const line of lines) {
      const id = line.match(/[A-Z]+-?\d+/)?.[0],
        charge = line.match(/(\d+)%/);
      if (id && charge)
        bikes.push({ id, from: 0, charge: +charge[1], locked: !line.includes('解锁成功') });
    }
  if (!r)
    for (const [i, charge] of [
      [100, 65],
      [90, 40],
      [85, 40],
      [72, 95],
      [100, 8],
    ][e - 66].entries())
      bikes.push({ from: i === 0 ? 100 : 0, id: 'BK-10' + (i + 1), charge, locked: i === 1 });
  return {
    bikes: Array.from(new Map(bikes.map((b) => [b.id, b])).values()).slice(0, 3),
    name: cls?.[1] ?? (e === 69 ? 'EBike' : 'SharedBike'),
    base: cls?.[2] ?? (!r && e === 69 ? 'SharedBike' : ''),
    pins: code.match(/__init__\(self,([^)]*)/)?.[1].replace(/=[^,]+/g, '') ?? 'bike_id, battery, locked',
    status: r
      ? last || bikes.map((b) => b.id).join(' / ')
      : [
          'unlock()  ·  BK-101',
          '__init__  ×  2',
          'BK-101  /  骑行 3 km   ·   剩余 85%',
          'EBike  /  super().__init__',
          'Station 01  /  2 bikes',
        ][e - 66],
  };
}
export function dispatch(p: Props) {
  const { r, e, code, vars, lines, last } = read(p);
  const mode = /re\.|import re\b/.test(code)
    ? 4
    : /filter\(/.test(code)
      ? 3
      : /key\s*=|\.sort\(/.test(code)
        ? 2
        : /map\(/.test(code)
          ? 5
          : e - 71;
  const rule =
    code.match(/re\.\w+\(\s*r?["']([^"']+)/)?.[1] ??
    code.match(/filter\((lambda [^,]+)/)?.[1] ??
    code.match(/(?:key\s*=\s*lambda|lambda |if |map\()[^\n]+/)?.[0] ??
    code.match(/[\[{]([^\n]+?) for /)?.[1] ??
    [
      'if w >= 5',
      'code : weight',
      'key=lambda p: p["weight"]',
      'filter(is_valid, codes)',
      '[A-Z]{2}\\d{8}',
      'map(str.upper, codes)',
    ][mode];
  const lists = vars.filter((v) => ['list', 'dict', 'set', 'tuple'].includes(v.pyType));
  const printed = lines.flatMap((s) => s.match(/\[.*\]|\{.*\}|set\(\)/g) ?? []);
  const output =
    printed.at(-1) ??
    ([...lists].reverse().find((v) => v.pyType === 'list' && mode === 2) ?? lists.at(-1))?.value;
  const row = (s: string) => fields(s).id ?? uq(s).replace(/['"]/g, '');
  const result = lists.find((v) => v.value === output);
  let data = output ? items(output).map(row) : lines;
  if (result?.listPreview && !data.length) data = result.listPreview.entries.map(row);
  if (mode === 4 && last)
    data = lines.flatMap((s) => {
      const v = s.split(/[:：]\s*/).at(-1)!;
      return v.startsWith('[') ? items(v).map(uq) : v === 'None' ? [] : [v];
    });
  if (!r)
    data = [
      ['5.8 kg', '6.0 kg'],
      ['P1 : 1.5', 'P3 : 5.5'],
      ['P2', 'P1', 'P3'],
      ['SF01', 'YT02', 'JD03'],
      ['SF20260518', 'JD20260519', 'YT20260009'],
    ][e - 71];
  const source = lists.find((v) => v.name === code.match(/filter\([^,]+,\s*(\w+)/)?.[1]) ?? lists[0];
  const input = (source?.listPreview?.entries ?? items(source?.value ?? '')).map(row);
  const rejected = r
    ? input.length > data.length
      ? input.find((s) => !data.includes(s))
      : undefined
    : mode === 2
      ? undefined
      : ['1.2 kg', 'P2', '', 'BAD', 'SF-0'][mode];
  return {
    mode: ['COMPREHENSION', 'COMPREHENSION', 'LAMBDA SORT', 'FILTER', 'REGEX SCAN', 'MAP'][mode],
    rule,
    data,
    count: mode === 4 && last ? data.length : (result?.listPreview?.length ?? data.length),
    rejected,
  };
}
export function weather(p: Props) {
  const { r, e, vars, lines, code, get } = read(p);
  let values = [
    [8, 9, 10, 9, 11, 10, 55],
    [4, 2, 1],
    [18, 22, 26, 30],
    [24, 26],
    [96, 88, 72],
  ][e - 81];
  let names = [[], ['晴', '多云', '小雨'], [], ['东楼', '西楼'], ['傍晚', '清晨', '午后']][e - 81];
  let unit = ['km/h', '次', '°C', '°C', '分'][e - 81];
  const board = vars.find((v) => v.name === 'board')?.listPreview?.entries.map(fields);
  if (r) {
    values = [];
    names = [];
    const sources = [
      ...vars.map((v) => ({ name: v.name, value: v.value })),
      ...lines.map((value) => ({ name: '', value: value.match(/\[.*\]|\{.*\}/)?.[0] ?? '' })),
    ];
    for (const src of sources) {
      const dict = pairs(src.value.replace(/^Counter\((.*)\)$/, '$1'));
      const nums = (dict.length ? dict.map((x) => x.val) : items(src.value)).map(Number);
      if (nums.length && nums.every(Number.isFinite)) {
        values = nums;
        names = dict.map((x) => x.key);
        if (/rain|mm/i.test(src.name)) unit = 'mm';
        else if (/temp/i.test(src.name)) unit = '°C';
        else if (/wind/i.test(src.name)) unit = 'km/h';
        break;
      }
    }
    if (!values.length) {
      const series = lines
        .map((line) => line.match(/(?:^|[:：])\s*(-?\d+(?:\.\d+)?(?:[,，\s]+-?\d+(?:\.\d+)?)+)$/)?.[1])
        .find(Boolean);
      if (series)
        values = series
          .split(/[,，\s]+/)
          .map(Number)
          .filter(Number.isFinite);
    }
    const grouped = lines.map((s) => s.match(/^(\S+).*均温\s*(-?[\d.]+)°C/)).filter((m) => m !== null);
    if (e === 82 && grouped.length) {
      names = grouped.map((m) => m[1]);
      values = grouped.map((m) => +m[2]);
      unit = '°C';
    }
    if (!values.length) {
      const tuples = vars
        .map((v) => items(v.value).map((row) => items(row)))
        .find(
          (rows) => rows.length && rows.every((row) => row.length === 2 && Number.isFinite(+row[1])),
        );
      if (tuples) {
        names = tuples.map((row) => uq(row[0]));
        values = tuples.map((row) => +row[1]);
      }
    }
    if (board?.length && board.every((b) => Number.isFinite(+b.score))) {
      values = board.map((b) => +b.score);
      names = board.map((b) => b.period);
    }
    if (!values.length)
      values = lines
        .filter((x) => /^-?[\d.]+$/.test(x))
        .map(Number)
        .filter(Number.isFinite);
    if (!names.length) names = items(get('zones')).map(uq);
    unit = code.match(/ylabel\(["'][^"']*?(°C|mm|km\/h|分)/)?.[1] ?? unit;
  }
  const sorted = [...values].sort((a, b) => a - b),
    n = values.length;
  const mean = values.reduce((s, v) => s + v, 0) / n,
    median = (sorted[Math.floor(n / 2)] + sorted[Math.floor((n - 1) / 2)]) / 2;
  const metrics = ['temp', 'humidity', 'wind'].map((key, i) =>
    r
      ? board?.[0]?.[key] ||
        get(key) ||
        get('avg_' + key[0]) ||
        (i === 2 && unit === 'km/h' && n
          ? String(+mean.toFixed(2))
          : i === 0 && unit === '°C' && n
            ? String(+mean.toFixed(2))
            : '') ||
        lines.join(' ').match([/(-?[\d.]+)\s*°C/, /([\d.]+)\s*%/, /([\d.]+)\s*km\/h/][i])?.[1] ||
        '—'
      : ['22', '54', e === 81 ? '16' : '8'][i],
  );
  return { values, names, unit, mean, median, max: sorted.at(-1) ?? NaN, metrics };
}
export function tower(p: Props) {
  const { r, e, code, get, lines, last, vars } = read(p);
  const guard = /步数上限|最大步数|step limit/i.test(last);
  const progress = last.match(/(?:步数|step)\s*(\d+)\s*\/\s*(\d+)/i);
  const limit =
    Number(progress?.[2] || get('MAX_STEPS') || code.match(/MAX_STEPS\s*=\s*(\d+)/)?.[1] || 3) || 0;
  const step = guard ? limit : Number(progress?.[1] || get('step') || (!r && e >= 89 ? 2 : 1)) || 0;
  const policy =
    get('READONLY_ALLOWLIST') ||
    get('WHITELIST') ||
    get('ALLOWED_TOOLS') ||
    code.match(/(?:ALLOWLIST|WHITELIST|ALLOWED_TOOLS)\s*=\s*([\[{][^}\]]*[}\]])/)?.[1];
  const allowed = items(policy ?? '').map(uq);
  const registry = Array.from(
    (code.match(/(?:TOOLS|TOOL_REGISTRY)\s*=\s*\{([^}]*)/)?.[1] ?? '').matchAll(/["'](\w+)["']\s*:/g),
    (m) => m[1],
  );
  const calls = Array.from(
    code.matchAll(/(?:safe_call_tool|call_tool|_safe_call)\(\s*["'](\w+)/g),
    (m) => m[1],
  );
  if (get('tool_name')) calls.push(get('tool_name'));
  const blocked = lines.join(' ').match(/(?:拒绝|拦截|denied|unknown tool)[^'"]*['"](\w+)/i)?.[1];
  const tools = Array.from(new Set([...(blocked ? [blocked] : []), ...calls, ...registry, ...allowed]));
  if (!r && e === 90) tools.push('query_parcel', 'query_notice', 'query_weather', 'clear_notices');
  if (tools.length < 3)
    for (const name of ['query_parcel', 'query_notice', 'query_weather'])
      if (!tools.includes(name) && tools.length < 3) tools.push(name);
  if (!r && e === 89) tools.splice(0, 3, 'get_parcel', 'get_notice', 'wipe_notices');
  const cancelled = /已取消/.test(last);
  const schema = cancelled
    ? ''
    : e === 87 && get('s')
      ? get('s')
      : ([...vars.map((v) => v.value), ...lines].reverse().find((x) => /["']intent["']/.test(x)) ?? '');
  const intent =
    get('intent') ||
    schema.match(/["']intent["']\s*:\s*["'](\w+)/)?.[1] ||
    calls.at(-1) ||
    (r
      ? blocked ||
        (/天台|天气/.test(last)
          ? 'query_weather'
          : /公告/.test(last)
            ? 'query_notice'
            : /快递|单号/.test(last)
              ? 'query_parcel'
              : '—')
      : ['query_notice', 'query_weather', 'query_parcel', 'get_parcel', 'query_parcel'][e - 86]);
  const slots =
    cancelled || (blocked && e === 90)
      ? '{}'
      : get('slots') ||
        get('params') ||
        schema.match(/["'](?:slots|params)["']\s*:\s*(\{[^}]*\})/)?.[1] ||
        (r
          ? (lines
              .join(' ')
              .match(/[A-Z]{2}\d{8}/g)
              ?.at(-1) ?? '{}')
          : ['南门站', '{}', '{}', 'SF20260518', 'SF20260518'][e - 86]);
  const need = r ? /请问|缺少|缺失|请提供|need slot/i.test(last) : e === 88;
  const invalid =
    /False|无效|不合法|解析失败|校验失败/.test(last) ||
    get('valid') === 'False' ||
    get('ok') === 'False';
  return {
    limit,
    step,
    guard: guard || step > limit,
    tools: tools.slice(0, 4).map((name) => ({
      name,
      deny:
        name === blocked ||
        (policy ? !allowed.includes(name) : /wipe|clear|delete|unknown|write/.test(name)),
    })),
    intent,
    slots,
    need,
    invalid,
    response: r
      ? last.replace(/^助手[:：]\s*(\[.*?\])?/, '')
      : [
          '南门站 · 晚高峰加密班次',
          '天气查询',
          '请问您的快递单号是多少？',
          '东门快递柜 03',
          '已到达社区东门快递柜 3 号格',
        ][e - 86],
  };
}
