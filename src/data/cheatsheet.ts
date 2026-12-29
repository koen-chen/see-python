export interface ErrorCardItem {
  name: string;
  zh: string;
  trigger: string;
  fix: string;
  episodeId: number;
}

export interface ContainerCompareRow {
  typeName: string;
  syntax: string;
  ordered: string;
  mutable: string;
  useCase: string;
  episodeId: number;
}

export const COMMON_ERRORS: ErrorCardItem[] = [
  { name: 'SyntaxError', zh: '语法错误', trigger: '漏冒号、中文引号、括号没配对、非法关键字作变量名', fix: '先看箭头指到的位置和上一行末尾', episodeId: 56 },
  { name: 'IndentationError', zh: '缩进错误', trigger: 'if/for/def 下方未缩进，或混用 Tab 与空格', fix: '统一使用 4 个空格缩进，对齐同一代码块', episodeId: 17 },
  { name: 'NameError', zh: '名字未定义', trigger: '变量名或函数名拼错、先用后定义', fix: '核对拼写与大小写（price ≠ Price）', episodeId: 3 },
  { name: 'TypeError', zh: '类型不兼容', trigger: '把整数和字符串相加（10 + "6"）或对 None 做运算', fix: '用 type() 查两边类型，按需用 int()/str() 转换', episodeId: 2 },
  { name: 'ValueError', zh: '值不合法', trigger: 'int("abc")、int("2.5") 或传入非法参数', fix: '先校验输入格式，必要时用 try/except ValueError', episodeId: 12 },
  { name: 'IndexError', zh: '索引越界', trigger: '访问空列表 queue[0] 或超出长度的下标', fix: '取值前先判断 len(queue) > 0 或用切片', episodeId: 31 },
  { name: 'KeyError', zh: '字典缺键', trigger: '直接 card["phone"] 或 del 不存在的键', fix: '改用 in 检查或 card.get("phone", "")', episodeId: 37 },
  { name: 'ZeroDivisionError', zh: '除以零', trigger: '分母为 0（如空列表求均值时 len 为 0）', fix: '除法前先判断分母不为 0', episodeId: 81 },
  { name: 'AttributeError', zh: '没有该属性/方法', trigger: '对 None 调用 .get() 或方法名拼写错误', fix: '检查对象是否为 None 或核对类型', episodeId: 78 },
  { name: 'ModuleNotFoundError / ImportError', zh: '模块或名称导入失败', trigger: '第三方包未安装、未激活 venv 或模块内无该名称', fix: '确认虚拟环境并 pip install，核对模块与函数拼写', episodeId: 55 },
  { name: 'FileNotFoundError', zh: '找不到文件', trigger: '相对路径写错或文件尚未创建就用 "r" 打开', fix: '用 Path.exists() 检查或捕获异常走兜底', episodeId: 61 },
];

export const CONTAINER_MATRIX: ContainerCompareRow[] = [
  { typeName: '列表 list', syntax: '["甲", "乙"]', ordered: '有序（按位置 0, 1...）', mutable: '可变（增删改）', useCase: '候车队列、按顺序记录一批项', episodeId: 31 },
  { typeName: '字典 dict', syntax: '{"名字": "橘座"}', ordered: '保留插入顺序（按键查）', mutable: '可变（按键更新）', useCase: '萌宠档案卡、商品属性、JSON 数据', episodeId: 36 },
  { typeName: '元组 tuple', syntax: '(3, 5) / (1,)', ordered: '有序（按位置解包）', mutable: '不可变（防误改）', useCase: '影院锁定座位、固定坐标、函数多返回值', episodeId: 41 },
  { typeName: '集合 set', syntax: '{"星际漫游", "云端列车"} / set()', ordered: '无序（自动去重）', mutable: '可变（交并差）', useCase: '投票去重、找两人共同想看的电影片单', episodeId: 43 },
];

export const OPERATOR_PRECEDENCE = [
  { level: '1（最高）', ops: '( )', desc: '括号强制最先算，写复杂规则优先加括号显式表达意图', ep: 9 },
  { level: '2', ops: '**', desc: '乘方（如 2 ** 3 得 8）', ep: 7 },
  { level: '3', ops: '*  /  //  %', desc: '乘、真除（恒返回 float）、整除（向下取整）、取余', ep: 7 },
  { level: '4', ops: '+  -', desc: '加、减（数字相加，字符串拼接）', ep: 6 },
  { level: '5', ops: '==  !=  <  <=  >  >=  in  is', desc: '比较、成员判断、身份判断（is None）', ep: 16 },
  { level: '6', ops: 'not  >  and  >  or', desc: '逻辑运算：非高于与，与高于或，混用务必加括号', ep: 19 },
  { level: '7（最低）', ops: '=  +=  -=  *=  /=  //=  %=  **=', desc: '赋值与复合赋值：永远先算完等号右边，再绑定回左边变量', ep: 8 },
];
