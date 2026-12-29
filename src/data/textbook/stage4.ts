import type { TextbookLesson } from '../../types';

export const TEXTBOOK_STAGE4: Record<number, TextbookLesson> = {
  // =========================================================================
  // 第十五章：SQLite 数据库与 SQL 增删查统计（数据中心，Ep 71–75）
  // =========================================================================
  71: {
    episodeId: 71,
    summaryOneLiner:
      '理解关系型数据库（SQL）与文档型数据库（NoSQL）的核心差异，掌握 sqlite3.connect() 连接、CREATE TABLE IF NOT EXISTS 建表与 INTEGER PRIMARY KEY 主键唯一标识。',
    cityConnection:
      '来到第 15 站「数据中心」：共享单车在同一秒可能发生多笔借车，时间与站名都会重复，必须用数据表和唯一主键流水号给每条事件颁发不可重复的身份证。',
    objectives: [
      '分清关系型数据库（SQL / SQLite）与文档型数据库（NoSQL / MongoDB）的适用场景与核心差异',
      '使用 sqlite3.connect() 建立连接，用 CREATE TABLE IF NOT EXISTS 规范建表',
      '理解 INTEGER PRIMARY KEY 自增主键的作用，确保同一秒的重复事件也能被唯一区分',
    ],
    syntaxCards: [
      { syntax: 'conn = sqlite3.connect(":memory:")', meaning: '连接内存数据库（传文件路径如 "city.db" 则持久化到磁盘）' },
      { syntax: 'CREATE TABLE IF NOT EXISTS trips (...)', meaning: '表不存在时才新建，防止重复运行脚本报错' },
      { syntax: 'id INTEGER PRIMARY KEY', meaning: '声明自增整数主键，唯一标识表中的每一行记录' },
      { syntax: 'conn.close()', meaning: '关闭数据库连接，释放文件句柄与资源' },
    ],
    sections: [
      {
        heading: '1. 关系型数据库（SQL）vs 文档型数据库（NoSQL）',
        paragraphs: [
          '当业务数据从几十条增长到成千上万条、且需要频繁按条件筛选与汇总时，纯文本或 JSON 文件会越来越难维护，这时就需要**数据库（Database）**。',
          '工程界最常见的两大阵营是**关系型数据库（SQL）**与**文档型数据库（NoSQL，如 MongoDB）**。Python 标准库内置了轻量级关系型数据库 `sqlite3`，无需安装额外服务即可直接操作标准 SQL。',
        ],
        table: {
          headers: ['对比维度', '关系型数据库（SQL：SQLite / PostgreSQL）', '文档型数据库（NoSQL：MongoDB）'],
          rows: [
            ['数据模型', '二维表（Table）：行（Row）与列（Column）', '集合（Collection）中的 JSON/BSON 文档'],
            ['结构约束', '强 Schema：建表时先定义列名、类型与主键约束', '弱 Schema：同一集合内不同文档字段可灵活增减'],
            ['查询语言', '标准化 SQL（`SELECT` / `WHERE` / `GROUP BY`）', '基于 JSON 查询文档的 API（如 `find({"station": "北站"})`）'],
            ['典型场景', '账本、订单、借还台账、需要强一致性与多维统计', '内容流、日志快照、字段频繁演化的半结构化数据'],
          ],
        },
      },
      {
        heading: '2. 建表与主键：为什么不能拿时间当唯一标识？',
        paragraphs: [
          '在共享单车台账中，`08:30:00` 这一秒南站可能同时被借走两辆车。时间可以重复、站点名也可以重复，所以必须引入一个**主键（`PRIMARY KEY`）**列。',
          '在 SQLite 中将列定义为 `INTEGER PRIMARY KEY` 后，插入数据时如果不显式传 `id`，数据库会自动分配递增的唯一整数（`1, 2, 3...`）；如果强行插入重复的 `id`，数据库会立刻抛出 `sqlite3.IntegrityError` 拦截冲突。',
        ],
        code: {
          caption: '建立借还事件表并验证同秒双借自动分配不同主键',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, "
    "happened_at TEXT NOT NULL, "
    "station TEXT NOT NULL, "
    "action TEXT NOT NULL)"
)

conn.execute(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    ("08:30:00", "南站", "借车"),
)
conn.execute(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    ("08:30:00", "南站", "借车"),
)

for row in conn.execute("SELECT id, happened_at, station, action FROM trips"):
    print(row)
conn.close()`,
          output: `(1, '08:30:00', '南站', '借车')
(2, '08:30:00', '南站', '借车')`,
        },
      },
    ],
    mistakes: [
      {
        title: '把发生时间（happened_at）设为 PRIMARY KEY',
        wrongCode: 'CREATE TABLE trips (happened_at TEXT PRIMARY KEY, station TEXT)',
        rightCode: 'CREATE TABLE IF NOT EXISTS trips (id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT)',
        reason: '同一秒内完全可能发生多笔借车，把时间当主键会导致第二笔合法借车直接报错失败；时间只应作描述字段，主键必须用独立流水号。',
      },
      {
        title: '建表漏写 IF NOT EXISTS 导致二次启动崩溃',
        wrongCode: 'conn.execute("CREATE TABLE trips (id INTEGER PRIMARY KEY)")  # 第二次运行报 OperationalError',
        rightCode: 'conn.execute("CREATE TABLE IF NOT EXISTS trips (id INTEGER PRIMARY KEY)")',
        reason: '持久化数据库重启时表已存在，加上 IF NOT EXISTS 才能让初始化代码幂等、安全地反复执行。',
      },
    ],
    exercises: [
      {
        id: 'ex-071-1',
        title: '练习 1：建表插入三条同秒记录并按主键精准查找第 2 条',
        goal: '在内存库建 `trips` 表（含 `id INTEGER PRIMARY KEY`, `happened_at`, `station`, `action`），用 `executemany` 插入 3 条 `08:30:00` 的记录，再查询并打印 `id = 2` 的那一行元组。',
        starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT, action TEXT)"
)
rows = [
    ("08:30:00", "南站", "借车"),
    ("08:30:00", "北站", "还车"),
    ("08:30:00", "南站", "借车"),
]
# 1. 用 executemany 插入 rows
# 2. 查询 id = 2 的记录并用 fetchone() 打印
conn.close()`,
        solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT, action TEXT)"
)
rows = [
    ("08:30:00", "南站", "借车"),
    ("08:30:00", "北站", "还车"),
    ("08:30:00", "南站", "借车"),
]
conn.executemany(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    rows,
)
row = conn.execute(
    "SELECT id, happened_at, station, action FROM trips WHERE id = ?",
    (2,),
).fetchone()
print(row)
conn.close()`,
        expectedOutput: `(2, '08:30:00', '北站', '还车')`,
      },
    ],
    takeaway: '时间与站名都可以重复，主键必须唯一标识数据表的每一行；建表加上 IF NOT EXISTS，把时间留作描述信息。',
  },

  72: {
    episodeId: 72,
    summaryOneLiner:
      '掌握 SQL 的增删改语句（INSERT / UPDATE / DELETE）与数据库事务控制：commit() 确认落盘、rollback() 撤销未提交改动，以及 with conn: 自动提交与回滚。',
    cityConnection:
      '在数据中心录完还车事件后，如果不提交事务，断电或重连就会人间蒸发；写错一笔时及时回滚，就像在账本盖章前撕掉草稿纸。',
    objectives: [
      '掌握 INSERT、UPDATE、DELETE 三种写操作的基本语法与 WHERE 条件边界',
      '理解事务中 commit() 与 rollback() 的区别，以及为什么写操作必须提交才会持久生效',
      '学会使用 with conn: 上下文管理器，让正常执行自动 commit、发生异常自动 rollback',
    ],
    syntaxCards: [
      { syntax: 'INSERT INTO 表 (列) VALUES (?)', meaning: '向表中插入新行' },
      { syntax: 'UPDATE 表 SET 列 = ? WHERE id = ?', meaning: '按条件修改已有行（切勿漏写 WHERE）' },
      { syntax: 'DELETE FROM 表 WHERE id = ?', meaning: '按条件删除已有行（切勿漏写 WHERE）' },
      { syntax: 'conn.commit() / conn.rollback()', meaning: '提交当前事务使其生效 / 回滚撤销未提交的所有改动' },
    ],
    sections: [
      {
        heading: '1. 写操作三件套：INSERT、UPDATE 与 DELETE',
        paragraphs: [
          '在 SQL 中，改变表内数据的操作统称为 **DML（数据操纵语言）**，最核心的是增（`INSERT`）、改（`UPDATE`）、删（`DELETE`）。',
        ],
        table: {
          headers: ['语句', '作用', '关键注意点'],
          rows: [
            ['`INSERT INTO trips (station, action) VALUES (?, ?)`', '新增一行记录', '列名顺序与 `?` 占位符元组必须一一对应'],
            ['`UPDATE trips SET action = ? WHERE id = ?`', '更新指定行的字段', '漏写 `WHERE` 会把**整张表**所有行都改掉！'],
            ['`DELETE FROM trips WHERE id = ?`', '删除指定行', '漏写 `WHERE` 会**清空整张表**！'],
          ],
        },
      },
      {
        heading: '2. 事务的 commit()、rollback() 与 with conn:',
        paragraphs: [
          '在 SQLite 中，执行 `INSERT / UPDATE / DELETE` 只是把改动写进当前**事务（Transaction）**的暂存区。只有调用 `conn.commit()` 后，改动才真正落盘；如果在提交前调用 `conn.rollback()`，未提交的改动会全部撤销，而已提交的历史记录安然无恙。',
          '更推荐的工程写法是使用 `with conn:` 上下文管理器：代码块正常结束时自动 `commit()`，一旦中途抛出异常则自动 `rollback()`，避免半截脏数据留进账本。',
        ],
        code: {
          caption: '演示提交、回滚与 with conn: 自动事务管理',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT)")

# 1. 提交一笔合法记录
conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("南站", "借车"))
conn.commit()

# 2. 写入一笔草稿后回滚撤销
conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("东站", "还车"))
conn.rollback()

# 3. 用 with conn: 自动提交更新操作
with conn:
    conn.execute("UPDATE trips SET action = ? WHERE station = ?", ("已还车", "南站"))

print(conn.execute("SELECT station, action FROM trips").fetchall())
conn.close()`,
          output: `[('南站', '已还车')]`,
        },
      },
    ],
    mistakes: [
      {
        title: '执行 INSERT 后忘记 commit() 就关闭连接',
        wrongCode: 'conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("北站", "还车"))\nconn.close()  # 未提交的事务会被自动回滚，重新打开查不到！',
        rightCode: 'with conn:\n    conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("北站", "还车"))\nconn.close()',
        reason: '验收任何持久化写入程序时，必须 commit 后关闭连接再重新打开查询，才能确认数据真正落盘。',
      },
      {
        title: 'UPDATE 或 DELETE 漏写 WHERE 条件',
        wrongCode: 'conn.execute("DELETE FROM trips")  # 误删全表数据！',
        rightCode: 'conn.execute("DELETE FROM trips WHERE id = ?", (2,))',
        reason: '不带 WHERE 的 UPDATE / DELETE 会作用到表里的每一行，操作前务必先用同条件的 SELECT 核对命中范围。',
      },
    ],
    exercises: [
      {
        id: 'ex-072-1',
        title: '练习 1：提交一笔、回滚一笔，并删除指定测试行',
        goal: '建 `trips` 表，先插入 `("南站", "借车")` 和 `("北站", "还车")` 并 `commit()`；再插入 `("东站", "借车")` 后 `rollback()`；最后删除 `station = "南站"` 并提交，打印剩余所有 `(station, action)` 列表。',
        starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT)")

# 1. 插入南站借车、北站还车并 commit
# 2. 插入东站借车并 rollback
# 3. 删除南站记录并 commit
print(conn.execute("SELECT station, action FROM trips").fetchall())
conn.close()`,
        solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT)")

conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("南站", "借车"))
conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("北站", "还车"))
conn.commit()

conn.execute("INSERT INTO trips (station, action) VALUES (?, ?)", ("东站", "借车"))
conn.rollback()

with conn:
    conn.execute("DELETE FROM trips WHERE station = ?", ("南站",))

print(conn.execute("SELECT station, action FROM trips").fetchall())
conn.close()`,
        expectedOutput: `[('北站', '还车')]`,
      },
    ],
    takeaway: 'commit() 让改动真正生效，rollback() 撤销未提交草稿，with conn: 自动护航；UPDATE/DELETE 动手前必查 WHERE。',
  },

  73: {
    episodeId: 73,
    summaryOneLiner:
      '掌握 SELECT ... WHERE ... ORDER BY ... LIMIT 完整查询子句，并始终使用 ? 参数化绑定传值，彻底阻断 SQL 注入攻击。',
    cityConnection:
      '数据中心每天要响应全城各站点的查账请求：把站点名放进 ? 占位符而不是直接拼字符串，既能让同一条 SQL 安全复用，也能拦住恶意注入语句。',
    objectives: [
      '熟练组合 SELECT、WHERE、AND/OR、ORDER BY（ASC/DESC）与 LIMIT 精准取数',
      '理解为什么字符串拼接 SQL 会导致 SQL 注入漏洞，掌握 ? 参数化绑定的安全原理',
      '学会处理查询无匹配行时 fetchall() 返回空列表 []、fetchone() 返回 None 的边界情况',
    ],
    syntaxCards: [
      { syntax: 'SELECT 列 FROM 表 WHERE 条件', meaning: 'SELECT 决定读哪些列，WHERE 决定保留哪些行' },
      { syntax: 'ORDER BY 列 DESC LIMIT 2', meaning: '按指定列降序（DESC）或升序（ASC）排列，并限制最多返回 2 行' },
      { syntax: 'conn.execute(sql, (val,))', meaning: '参数化绑定：单元素元组必须加尾逗号 (val,)' },
    ],
    sections: [
      {
        heading: '1. 查询子句执行顺序与常用筛选',
        paragraphs: [
          '一条标准查询按固定书写顺序排列：`SELECT 列 -> FROM 表 -> WHERE 过滤条件 -> ORDER BY 排序 -> LIMIT 截断条数`。',
          '当没有任何行满足 `WHERE` 条件时，SQLite 不会报错：`fetchall()` 返回空列表 `[]`，`fetchone()` 返回 `None`。',
        ],
        table: {
          headers: ['子句', '示例', '作用'],
          rows: [
            ['`WHERE`', '`WHERE station = ? AND action = ?`', '多条件精确筛选记录'],
            ['`ORDER BY`', '`ORDER BY happened_at DESC, id ASC`', '先按时间倒序，时间相同按 id 升序'],
            ['`LIMIT`', '`LIMIT 3`', '只取前 3 条（常用于 Top-N 榜单或分页）'],
          ],
        },
      },
      {
        heading: '2. 参数化绑定 (?) 如何防住 SQL 注入',
        paragraphs: [
          '如果用 f-string 直接拼接用户输入：`f"SELECT * FROM trips WHERE station = \'{user_input}\'"`，当恶意用户输入 `北站\' OR \'1\'=\'1` 时，SQL 语义会被篡改成“条件恒成立”，导致全表数据泄露！',
          '使用 `?` 占位符并将值作为第二个参数元组传入后，SQLite 会先把 SQL 语法结构编译固定，再把用户输入**纯粹当作字面数据值**去比对，从根源上杜绝 SQL 注入。',
        ],
        code: {
          caption: '用参数化绑定安全筛选北站记录并抵御注入输入',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT, action TEXT)"
)
conn.executemany(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    [
        ("08:10", "南站", "借车"),
        ("08:15", "北站", "借车"),
        ("08:25", "北站", "还车"),
        ("08:30", "北站", "借车"),
    ],
)

def find_latest_by_station(connection, station_name, limit=2):
    sql = (
        "SELECT happened_at, action FROM trips "
        "WHERE station = ? ORDER BY happened_at DESC LIMIT ?"
    )
    return connection.execute(sql, (station_name, limit)).fetchall()

print("北站最新2条:", find_latest_by_station(conn, "北站"))
print("未知东站:", find_latest_by_station(conn, "东站"))
print("注入测试:", find_latest_by_station(conn, "北站' OR '1'='1"))
conn.close()`,
          output: `北站最新2条: [('08:30', '借车'), ('08:25', '还车')]
未知东站: []
注入测试: []`,
        },
      },
    ],
    mistakes: [
      {
        title: '用 f-string 拼接变量构造 SQL 语句',
        wrongCode: 'sql = f"SELECT * FROM trips WHERE station = \'{station}\'"  # 存在 SQL 注入高危漏洞',
        rightCode: 'sql = "SELECT * FROM trips WHERE station = ?"\nconn.execute(sql, (station,))',
        reason: '永远不要把外部变量直接拼进 SQL 字符串；使用 ? 参数化绑定既安全又自动处理引号转义。',
      },
      {
        title: '单参数元组漏写尾逗号',
        wrongCode: 'conn.execute("SELECT * FROM trips WHERE station = ?", ("北站"))  # 把字符串拆成 2 个字符！',
        rightCode: 'conn.execute("SELECT * FROM trips WHERE station = ?", ("北站",))',
        reason: '在 Python 中 ("北站") 只是带括号的字符串，不是元组；单元素元组必须写 ("北站",)。',
      },
    ],
    exercises: [
      {
        id: 'ex-073-1',
        title: '练习 1：筛选北站借车记录并按时间倒序取最新 1 条',
        goal: '在已有 4 条数据的 `trips` 表中，使用 `?` 参数化绑定查询 `station = "北站"` 且 `action = "借车"` 的记录，按 `happened_at DESC` 排序并 `LIMIT 1`，打印 `fetchall()` 结果。',
        starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT, action TEXT)"
)
conn.executemany(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    [
        ("08:10", "南站", "借车"),
        ("08:15", "北站", "借车"),
        ("08:25", "北站", "还车"),
        ("08:35", "北站", "借车"),
    ],
)
# 编写带 WHERE ... AND ... ORDER BY ... LIMIT ? 的参数化查询并打印
conn.close()`,
        solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, happened_at TEXT, station TEXT, action TEXT)"
)
conn.executemany(
    "INSERT INTO trips (happened_at, station, action) VALUES (?, ?, ?)",
    [
        ("08:10", "南站", "借车"),
        ("08:15", "北站", "借车"),
        ("08:25", "北站", "还车"),
        ("08:35", "北站", "借车"),
    ],
)
sql = (
    "SELECT happened_at, station, action FROM trips "
    "WHERE station = ? AND action = ? ORDER BY happened_at DESC LIMIT ?"
)
print(conn.execute(sql, ("北站", "借车", 1)).fetchall())
conn.close()`,
        expectedOutput: `[('08:35', '北站', '借车')]`,
      },
    ],
    takeaway: 'SELECT 选列、WHERE 筛行、ORDER BY 排序、LIMIT 截断；凡是变化的值一律走 ? 参数绑定，既防注入又防语法错。',
  },

  74: {
    episodeId: 74,
    summaryOneLiner:
      '掌握 SQL 五大聚合函数（COUNT / SUM / AVG / MIN / MAX）与 GROUP BY ... HAVING 分组统计，分清 WHERE（分组前筛行）与 HAVING（分组后筛组）的边界。',
    cityConnection:
      '数据中心要统计“各站早高峰借出多少次”：必须先用 WHERE 把还车记录剔除，再用 GROUP BY 按站分组计数，最后用 HAVING 找出借出繁忙的热点站。',
    objectives: [
      '熟练使用 COUNT(*)、SUM()、AVG()、MIN()、MAX() 对数值列或记录行做聚合汇总',
      '掌握 WHERE -> GROUP BY -> HAVING -> ORDER BY 的分组统计流水线',
      '清楚区分 WHERE（过滤原始明细行）与 HAVING（过滤分组后的聚合结果）的执行时机',
    ],
    syntaxCards: [
      { syntax: 'COUNT(*) / SUM(col) / AVG(col)', meaning: '分别统计行数、求和、求平均值（另有 MIN / MAX 求极值）' },
      { syntax: 'GROUP BY station', meaning: '按站点把记录折叠成若干组，每组输出一行聚合结果' },
      { syntax: 'HAVING COUNT(*) >= 2', meaning: '对分组后的统计值再次筛选，只保留满足条件的组' },
    ],
    sections: [
      {
        heading: '1. 五大聚合函数速查',
        paragraphs: [
          '当你想把成百上千条明细记录压缩成几个汇总指标时，直接在 SQL 层做聚合比把全表拉进 Python 内存更快、更省内存。',
        ],
        table: {
          headers: ['聚合函数', '含义', '共享单车示例'],
          rows: [
            ['`COUNT(*)`', '统计分组内的记录总行数', '各站借车总次数'],
            ['`SUM(minutes)`', '对数值列求和', '各站累计骑行总时长'],
            ['`AVG(minutes)`', '求数值列的算术平均', '各站平均单次骑行分钟数'],
            ['`MIN(minutes)` / `MAX(minutes)`', '求最小 / 最大值', '最短与最长一次骑行时长'],
          ],
        },
      },
      {
        heading: '2. 分组两步走：先 WHERE 筛明细，再 GROUP BY + HAVING 筛分组',
        paragraphs: [
          '统计“各站借车次数”时，最常见的错误是忘记 `WHERE action = "借车"`，结果把还车记录也算进了总数里。',
          '记住执行先后：**`WHERE` 先把不算数的明细行踢出去 → `GROUP BY` 按站点归组并算出聚合值 → `HAVING` 按聚合值过滤分组 → `ORDER BY` 排榜单**。',
        ],
        code: {
          caption: '先筛借车记录，再按站统计借出次数与总骑行时长，并用 HAVING 筛出高频站',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT, minutes INTEGER)"
)
conn.executemany(
    "INSERT INTO trips (station, action, minutes) VALUES (?, ?, ?)",
    [
        ("南站", "借车", 12),
        ("南站", "借车", 18),
        ("北站", "借车", 10),
        ("北站", "还车", 0),
        ("北站", "还车", 0),
    ],
)

sql = (
    "SELECT station, COUNT(*) AS borrow_count, SUM(minutes) AS total_min, AVG(minutes) AS avg_min "
    "FROM trips "
    "WHERE action = ? "
    "GROUP BY station "
    "HAVING COUNT(*) >= ? "
    "ORDER BY borrow_count DESC"
)
print(conn.execute(sql, ("借车", 1)).fetchall())
print("借车 >= 2 次的热点站:", conn.execute(sql, ("借车", 2)).fetchall())
conn.close()`,
          output: `[('南站', 2, 30, 15.0), ('北站', 1, 10, 10.0)]
借车 >= 2 次的热点站: [('南站', 2, 30, 15.0)]`,
        },
      },
    ],
    mistakes: [
      {
        title: '漏写 WHERE 把无关类型也算进分组总数',
        wrongCode: 'SELECT station, COUNT(*) FROM trips GROUP BY station  # 把还车也算成了借车！',
        rightCode: 'SELECT station, COUNT(*) FROM trips WHERE action = "借车" GROUP BY station',
        reason: '新增还车记录绝对不能改变“各站借出次数”；统计口径必须先在 WHERE 里过滤干净。',
      },
      {
        title: '在 WHERE 子句里直接使用聚合函数',
        wrongCode: 'SELECT station, COUNT(*) FROM trips WHERE COUNT(*) >= 2 GROUP BY station  # 语法错误',
        rightCode: 'SELECT station, COUNT(*) FROM trips GROUP BY station HAVING COUNT(*) >= 2',
        reason: 'WHERE 在分组之前执行，此时还没有算出 COUNT(*)；针对聚合结果的筛选必须写在 HAVING 里。',
      },
    ],
    exercises: [
      {
        id: 'ex-074-1',
        title: '练习 1：统计各站借车次数与最长骑行时长，筛出借车 >= 2 次的站点',
        goal: '对给定 `trips` 表，先用 `WHERE action = ?` 只保留 `"借车"`，再按 `station` 分组，计算 `COUNT(*)` 与 `MAX(minutes)`，用 `HAVING COUNT(*) >= 2` 过滤并按次数降序输出。',
        starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT, minutes INTEGER)"
)
conn.executemany(
    "INSERT INTO trips (station, action, minutes) VALUES (?, ?, ?)",
    [
        ("南站", "借车", 12),
        ("南站", "借车", 25),
        ("北站", "借车", 15),
        ("北站", "还车", 0),
        ("北站", "还车", 0),
        ("西站", "借车", 8),
        ("西站", "借车", 14),
        ("西站", "借车", 20),
    ],
)
# 编写 WHERE + GROUP BY + HAVING + ORDER BY 查询并打印 fetchall()
conn.close()`,
        solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE trips (id INTEGER PRIMARY KEY, station TEXT, action TEXT, minutes INTEGER)"
)
conn.executemany(
    "INSERT INTO trips (station, action, minutes) VALUES (?, ?, ?)",
    [
        ("南站", "借车", 12),
        ("南站", "借车", 25),
        ("北站", "借车", 15),
        ("北站", "还车", 0),
        ("北站", "还车", 0),
        ("西站", "借车", 8),
        ("西站", "借车", 14),
        ("西站", "借车", 20),
    ],
)
sql = (
    "SELECT station, COUNT(*) AS cnt, MAX(minutes) AS max_min "
    "FROM trips WHERE action = ? "
    "GROUP BY station HAVING COUNT(*) >= 2 "
    "ORDER BY cnt DESC"
)
print(conn.execute(sql, ("借车",)).fetchall())
conn.close()`,
        expectedOutput: `[('西站', 3, 20), ('南站', 2, 25)]`,
      },
    ],
    takeaway: '分组统计严格分两步：WHERE 先筛明细行，GROUP BY 聚合后用 HAVING 筛分组；新增无关类型绝不能污染结果。',
  },

  75: {
    episodeId: 75,
    summaryOneLiner:
      '综合实战：用 UNIQUE 唯一约束守护业务流水号，结合 try/except sqlite3.IntegrityError 精准反馈或 INSERT OR IGNORE 幂等去重，交付可追溯的共享单车借还台账。',
    cityConnection:
      '第十五章章末实战「数据中心总账」：网络抖动时同一张回执 R102 被连续上报两次，靠 UNIQUE 约束拦住重复入账，让全城账本一分不差。',
    objectives: [
      '理解业务唯一键（如 receipt_no TEXT UNIQUE NOT NULL）与自增主键 id 的分工配合',
      '掌握两种防重复入账策略：捕获 sqlite3.IntegrityError 精细日志 vs INSERT OR IGNORE 静默去重',
      '串联建表、防重写入、按站查询与分组聚合，完成可追溯台账的端到端验收',
    ],
    syntaxCards: [
      { syntax: 'receipt_no TEXT UNIQUE NOT NULL', meaning: '约束回执号既不能为空，也不能在表中重复出现' },
      { syntax: 'except sqlite3.IntegrityError:', meaning: '捕获唯一约束/主键冲突异常，配合 rollback() 安全跳过' },
      { syntax: 'INSERT OR IGNORE INTO ...', meaning: '遇到唯一冲突时静默跳过该行而不抛异常，适合批量幂等导入' },
    ],
    sections: [
      {
        heading: '1. 为什么必须把防重交给数据库 UNIQUE 约束？',
        paragraphs: [
          '如果只靠 Python 代码“先 SELECT 查一下有没有，再 INSERT”，在并发或重试场景下很容易出现漏网之鱼，且一旦换了个脚本写库规则就失效了。',
          '把 `UNIQUE NOT NULL` 写进表结构后，**无论谁来写表，数据库引擎都会在最底层铁面拦截重复回执**。注意前提：同一笔业务重试时必须沿用原回执号（如 `R102`）；如果重试时换了新编号（如 `R104`），系统就失去了识别重复的依据。',
        ],
        table: {
          headers: ['处理方式', '语法要点', '适用场景'],
          rows: [
            ['`try ... except sqlite3.IntegrityError`', '冲突时捕获异常并 `conn.rollback()`', '需要明确记录日志、返回“重复，已跳过”提示给调用方'],
            ['`INSERT OR IGNORE INTO ...`', '冲突时静默忽略，可用 `cursor.rowcount` 判断是否插入成功', '大批量历史数据补录、天然需要幂等去重的管道'],
          ],
        },
      },
      {
        heading: '2. 实战演练：拦截重复回执并统计各站借出',
        paragraphs: [
          '下面将 4 笔含重复编号 `R102` 的回执写入带 `UNIQUE` 约束的台账表，验证正常项入账、重复项拦截，最后汇总各站借车数：',
        ],
        code: {
          caption: '用 UNIQUE + IntegrityError 构建防重复借还台账',
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, "
    "receipt_no TEXT UNIQUE NOT NULL, "
    "station TEXT NOT NULL, "
    "action TEXT NOT NULL)"
)

receipts = [
    ("R101", "南站", "借车"),
    ("R102", "北站", "借车"),
    ("R102", "北站", "借车"),
    ("R103", "北站", "还车"),
]

for rno, station, action in receipts:
    try:
        conn.execute(
            "INSERT INTO trips (receipt_no, station, action) VALUES (?, ?, ?)",
            (rno, station, action),
        )
        conn.commit()
        print(f"{rno} 入账成功")
    except sqlite3.IntegrityError:
        conn.rollback()
        print(f"{rno} 重复，已跳过")

summary = conn.execute(
    "SELECT station, COUNT(*) FROM trips WHERE action = ? "
    "GROUP BY station ORDER BY COUNT(*) DESC, station ASC",
    ("借车",),
).fetchall()
print("各站借出:", summary)
conn.close()`,
          output: `R101 入账成功
R102 入账成功
R102 重复，已跳过
R103 入账成功
各站借出: [('北站', 1), ('南站', 1)]`,
        },
      },
    ],
    mistakes: [
      {
        title: '重复提交时给同一笔业务生成了新回执号',
        wrongCode: '# 第一次 R102，超时重试时又生成了 R104 -> 数据库无法识别是同一笔！',
        rightCode: '# 重试必须沿用原幂等键 R102，交给 UNIQUE 约束自动拦重',
        reason: '幂等防重依赖“同一事件拥有稳定不变的唯一标识”，换号重试会让 UNIQUE 约束形同虚设。',
      },
    ],
    exercises: [
      {
        id: 'ex-075-1',
        title: '练习 1：用 INSERT OR IGNORE 批量去重入账并验收最终条数',
        goal: '建带 `receipt_no TEXT UNIQUE NOT NULL` 的 `trips` 表，用 `INSERT OR IGNORE` 依次写入 4 笔含重复 `R102` 的回执，利用 `cur.rowcount` 统计成功笔数与跳过笔数并打印最终借车汇总。',
        starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, receipt_no TEXT UNIQUE NOT NULL, station TEXT, action TEXT)"
)
receipts = [
    ("R101", "南站", "借车"),
    ("R102", "北站", "借车"),
    ("R102", "北站", "借车"),
    ("R103", "北站", "还车"),
]
inserted = 0
skipped = 0
# 用 INSERT OR IGNORE 遍历写入，并用 cur.rowcount == 1 判断是否入账成功
print(f"成功: {inserted}, 跳过: {skipped}")
print("总行数:", conn.execute("SELECT COUNT(*) FROM trips").fetchone()[0])
conn.close()`,
        solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE IF NOT EXISTS trips ("
    "id INTEGER PRIMARY KEY, receipt_no TEXT UNIQUE NOT NULL, station TEXT, action TEXT)"
)
receipts = [
    ("R101", "南站", "借车"),
    ("R102", "北站", "借车"),
    ("R102", "北站", "借车"),
    ("R103", "北站", "还车"),
]
inserted = 0
skipped = 0
for rno, station, action in receipts:
    cur = conn.execute(
        "INSERT OR IGNORE INTO trips (receipt_no, station, action) VALUES (?, ?, ?)",
        (rno, station, action),
    )
    if cur.rowcount == 1:
        inserted += 1
    else:
        skipped += 1
conn.commit()
print(f"成功: {inserted}, 跳过: {skipped}")
print("总行数:", conn.execute("SELECT COUNT(*) FROM trips").fetchone()[0])
conn.close()`,
        expectedOutput: `成功: 3, 跳过: 1
总行数: 3`,
      },
    ],
    takeaway: '业务防重靠两件事：重试时沿用同一回执号 + 数据库层加 UNIQUE 约束；按需选择 IntegrityError 精细反馈或 INSERT OR IGNORE 静默去重。',
  },

  // =========================================================================
  // 第十六章：HTTP API 请求、状态码与容错缓存（通信塔，Ep 76–80）
  // =========================================================================
  76: {
    episodeId: 76,
    summaryOneLiner:
      '理解 HTTP 协议报文结构（请求行、请求头、请求体）与 RESTful 四大核心方法（GET / POST / PUT / DELETE），学会按接口约定发请求、读响应。',
    cityConnection:
      '来到第 16 站「通信塔」：全城站况牌不再本地瞎猜库存，而是按标准 API 契约向远程站点服务发出 GET 查询请求，并解析 JSON 响应。',
    objectives: [
      '掌握 HTTP 请求报文的三段结构（Request Line / Headers / Body）与响应报文结构',
      '分清 RESTful API 常用的 GET、POST、PUT、DELETE 四种方法及其语义边界',
      '能在写代码前先看懂接口契约三要素：路径参数、请求方法、返回字段位置',
    ],
    syntaxCards: [
      { syntax: 'GET /stations/north HTTP/1.1', meaning: 'HTTP 请求行：由方法（GET）、资源路径与协议版本组成' },
      { syntax: 'Headers: Content-Type / Accept', meaning: '请求头/响应头：传递格式声明（如 application/json）、认证令牌等元信息' },
      { syntax: 'json.loads(response["body"])', meaning: '将 HTTP 响应体中的 JSON 文本解析为 Python 字典' },
    ],
    sections: [
      {
        heading: '1. HTTP 报文三段式与 RESTful 四大方法',
        paragraphs: [
          '当程序通过网络向另一台服务器要数据时，双方遵循 **HTTP（超文本传输协议）**。无论是请求（Request）还是响应（Response），都由三部分组成：**起始行（Request/Status Line）**、**头部（Headers）**、**正文（Body，常为 JSON）**。',
          '在 **RESTful API** 风格中，URL 路径代表“资源”（如 `/stations/north`），而 HTTP 方法表达“对资源做什么动作”：',
        ],
        table: {
          headers: ['HTTP 方法', '语义动作', '是否带 Body', '幂等性 / 常见用途'],
          rows: [
            ['`GET`', '只读查询资源', '通常无', '安全且幂等：查北站当前可借车数 `GET /stations/north`'],
            ['`POST`', '新建资源或提交动作', '有（JSON）', '非幂等：提交一笔新借车订单 `POST /trips`'],
            ['`PUT`', '整体更新/替换资源', '有（JSON）', '幂等：覆盖更新某站点配置 `PUT /stations/north`'],
            ['`DELETE`', '删除指定资源', '通常无', '幂等：注销测试站点 `DELETE /stations/test`'],
          ],
        },
      },
      {
        heading: '2. 按接口约定构造请求并解析响应',
        paragraphs: [
          '接入任何外部服务前，先核对三件事：**能问什么路径**、**要传什么编号（如英文 `north` 而不是中文 `"北站"`）**、**答案藏在响应体的哪个字段里**。在离线或浏览器练习环境里，我们用本地字典模拟只读 API 服务，逻辑与真实 `requests.get()` 完全一致。',
        ],
        code: {
          caption: '模拟 RESTful GET 请求并解析 JSON 响应体',
          code: `import json

MOCK_API = {
    ("GET", "/stations/north"): {
        "status": 200,
        "headers": {"Content-Type": "application/json"},
        "body": '{"name": "北站", "bikes": 5}',
    },
    ("GET", "/stations/south"): {
        "status": 200,
        "headers": {"Content-Type": "application/json"},
        "body": '{"name": "南站", "bikes": 2}',
    },
}

def request_api(method, path):
    return MOCK_API.get(
        (method, path),
        {"status": 404, "headers": {"Content-Type": "application/json"}, "body": '{"error": "not found"}'},
    )

res = request_api("GET", "/stations/north")
data = json.loads(res["body"])
print("状态:", res["status"], "类型:", res["headers"]["Content-Type"])
print("站点:", data["name"], "可借:", data["bikes"])`,
          output: `状态: 200 类型: application/json
站点: 北站 可借: 5`,
        },
      },
    ],
    mistakes: [
      {
        title: '不看接口文档，直接传中文显示名当路径编号',
        wrongCode: 'request_api("GET", "/stations/北站")  # 接口约定的是 station_id="north"，结果返回 404',
        rightCode: 'request_api("GET", "/stations/north")',
        reason: 'URL 路径里的资源编号必须严格匹配服务端定义的 ID，展示名和内部 ID 往往不同。',
      },
    ],
    exercises: [
      {
        id: 'ex-076-1',
        title: '练习 1：按接口契约依次查询 south 与 east 并解析 JSON',
        goal: '使用给定的 `MOCK_API` 与 `fetch_station(station_id)`，循环查询 `("south", "east")`，每行打印 `station_id`、状态码 `status` 和 `json.loads(body)` 后的字典。',
        starterCode: `import json

MOCK_API = {
    "/stations/north": {"status": 200, "body": '{"name": "北站", "bikes": 5}'},
    "/stations/south": {"status": 200, "body": '{"name": "南站", "bikes": 2}'},
}

def fetch_station(station_id):
    path = f"/stations/{station_id}"
    return MOCK_API.get(path, {"status": 404, "body": '{"error": "not found"}'})

# 遍历 ("south", "east") 并打印 station_id, status, 解析后的字典
`,
        solutionCode: `import json

MOCK_API = {
    "/stations/north": {"status": 200, "body": '{"name": "北站", "bikes": 5}'},
    "/stations/south": {"status": 200, "body": '{"name": "南站", "bikes": 2}'},
}

def fetch_station(station_id):
    path = f"/stations/{station_id}"
    return MOCK_API.get(path, {"status": 404, "body": '{"error": "not found"}'})

for station_id in ("south", "east"):
    res = fetch_station(station_id)
    print(station_id, res["status"], json.loads(res["body"]))`,
        expectedOutput: `south 200 {'name': '南站', 'bikes': 2}
east 404 {'error': 'not found'}`,
      },
    ],
    takeaway: 'HTTP 报文分请求行、头部、正文三层；调用任何 API 前先核对方法、路径编号与返回字段位置。',
  },

  77: {
    episodeId: 77,
    summaryOneLiner:
      '熟记 HTTP 状态码五大分类（重点 2xx / 3xx / 4xx / 5xx），严格区分“传输层的请求成败”与“业务层的库存状态”，绝不把 404 未知站当成 0 辆空站。',
    cityConnection:
      '通信塔大屏如果直接忽略状态码，就会把“查无此站（404）”误报成“0 辆车”，把市民误导去根本不存在的站点——必须先验状态码再读业务数据。',
    objectives: [
      '掌握 HTTP 状态码 2xx（成功）、3xx（重定向）、4xx（客户端错误）、5xx（服务端错误）的含义',
      '分清 HTTP 状态码（本次请求成不成功）与业务字段（如 bikes=0 表示空站）两层语义',
      '养成“先分支校验状态码，确认 200 后再解析业务体”的防御式编程习惯',
    ],
    syntaxCards: [
      { syntax: '2xx (200 OK / 201 Created)', meaning: '请求成功，响应体中包含有效业务数据' },
      { syntax: '3xx (301 / 302 Redirect)', meaning: '资源已迁移或需跳转至新地址' },
      { syntax: '4xx (400 / 401 / 403 / 404)', meaning: '客户端错误：参数错、未认证、无权限或资源不存在' },
      { syntax: '5xx (500 / 502 / 503)', meaning: '服务端故障：内部崩溃、网关异常或临时维护，可考虑降级/重试' },
    ],
    sections: [
      {
        heading: '1. HTTP 状态码分类速查表',
        paragraphs: [
          'HTTP 状态码是一个 3 位整数，首位数字直接指明了大类归属：',
        ],
        table: {
          headers: ['分类', '典型状态码', '含义', '客户端处理策略'],
          rows: [
            ['`2xx` 成功', '`200 OK`、`201 Created`', '请求已成功处理', '安全解析响应体中的业务字段'],
            ['`3xx` 重定向', '`301`、`302`', '资源位于新的 URL', '跟随 `Location` 头或更新配置地址'],
            ['`4xx` 请求方问题', '`400`、`401`、`403`、`404`', '参数非法、未登录、越权或查无此物', '不要盲目重试，向用户明确提示原因'],
            ['`5xx` 服务端问题', '`500`、`502`、`503`', '服务器出错或临时维护', '展示“服务异常”，可有限次重试或走缓存降级'],
          ],
        },
      },
      {
        heading: '2. 状态码 vs 业务字段：空站（200 + 0 辆）≠ 未知站（404）',
        paragraphs: [
          '如果跳过状态码检查，直接写 `data.get("bikes", 0)`，那么 404 返回的 `{"error": "not found"}` 也会因为取不到 `bikes` 而回退成 `0`，把“不存在的站点”伪装成“空站”！',
          '正确顺序永远是：**先查 `res["status"]` → 分别处理 404 和非 200 → 只有 200 才读取 `data["bikes"]` 区分空站与有车**。',
        ],
        code: {
          caption: '先验 HTTP 状态码，再区分空站、有车、404 与 503',
          code: `import json

MOCK_API = {
    "west": {"status": 200, "body": '{"name": "西站", "bikes": 0}'},
    "south": {"status": 503, "body": '{"error": "maintenance"}'},
}

def check_station(station_id):
    res = MOCK_API.get(station_id, {"status": 404, "body": '{"error": "not found"}'})
    code = res["status"]
    if code == 404:
        return f"{station_id}：未找到该站点"
    if not (200 <= code < 300):
        return f"{station_id}：服务异常({code})"
    data = json.loads(res["body"])
    if data["bikes"] == 0:
        return f"{data['name']}：空站（0 辆）"
    return f"{data['name']}：可借 {data['bikes']} 辆"

for sid in ("west", "ghost", "south"):
    print(check_station(sid))`,
          output: `西站：空站（0 辆）
ghost：未找到该站点
south：服务异常(503)`,
        },
      },
    ],
    mistakes: [
      {
        title: '跳过状态码直接用 .get("bikes", 0) 兜底',
        wrongCode: 'data = json.loads(res["body"])\nprint(data.get("bikes", 0))  # 404 和 503 都会被静默显示成 0 辆！',
        rightCode: 'if res["status"] != 200:\n    return f"查询失败({res[\'status\']})"  # 先拦截异常状态码',
        reason: '默认值 0 会抹平“确实 0 辆车”与“请求根本没成功”之间的天壤之别。',
      },
    ],
    exercises: [
      {
        id: 'ex-077-1',
        title: '练习 1：实现状态码优先的站点状态检查器',
        goal: '补全 `check_station(station_id)`：先区分 `404`（返回 `"未找到该站点"`）和其它非 `200`（返回 `f"查询失败({code})"`），再在 `200` 下区分 `bikes == 0` 与正常车辆数，依次打印 `north`、`west`、`ghost`、`south` 的结果。',
        starterCode: `import json

MOCK_API = {
    "north": {"status": 200, "body": '{"name": "北站", "bikes": 5}'},
    "west": {"status": 200, "body": '{"name": "西站", "bikes": 0}'},
    "south": {"status": 503, "body": '{"error": "maintenance"}'},
}

def check_station(station_id):
    res = MOCK_API.get(station_id, {"status": 404, "body": '{"error": "not found"}'})
    # 先判断 404 和非 200，再解析 body 判断 bikes == 0 或 > 0
    pass

for sid in ("north", "west", "ghost", "south"):
    print(check_station(sid))`,
        solutionCode: `import json

MOCK_API = {
    "north": {"status": 200, "body": '{"name": "北站", "bikes": 5}'},
    "west": {"status": 200, "body": '{"name": "西站", "bikes": 0}'},
    "south": {"status": 503, "body": '{"error": "maintenance"}'},
}

def check_station(station_id):
    res = MOCK_API.get(station_id, {"status": 404, "body": '{"error": "not found"}'})
    code = res["status"]
    if code == 404:
        return "未找到该站点"
    if code != 200:
        return f"查询失败({code})"
    data = json.loads(res["body"])
    if data["bikes"] == 0:
        return f"{data['name']}：空站（0 辆）"
    return f"{data['name']}：可借 {data['bikes']} 辆"

for sid in ("north", "west", "ghost", "south"):
    print(check_station(sid))`,
        expectedOutput: `北站：可借 5 辆
西站：空站（0 辆）
未找到该站点
查询失败(503)`,
      },
    ],
    takeaway: 'HTTP 状态码回答“请求成没成功”，业务字段回答“站点本身什么状态”；先判状态码，再读业务体。',
  },

  78: {
    episodeId: 78,
    summaryOneLiner:
      '掌握深层嵌套 JSON 的链式安全取值（dict.get 配合 or {} 与 is None 判断），分清 0 辆与字段缺失，并了解 Web Scraping（BeautifulSoup）的合规边界。',
    cityConnection:
      '通信塔收到的真实响应往往层层嵌套（station -> inventory -> bikes / empty_docks）；既不能把空车位当成可借车，也不能因为 0 是假值就误判成缺失。',
    objectives: [
      '使用 json.loads() 与 (d.get("k") or {}) 链式安全提取深层嵌套字典字段，防止 KeyError 或显式 null 报错',
      '掌握用 is None 而不是 not 判断数值字段是否缺失，避免把合法的 0 误伤成“未知”',
      '了解公开网页解析（Web Scraping / BeautifulSoup）与官方 API 的差异及合规底线',
    ],
    syntaxCards: [
      { syntax: '(data.get("station") or {}).get("inventory")', meaning: '链式安全取值：兼顾“键不存在”与“键值为 JSON null (None)”两种情况' },
      { syntax: 'if bikes is None:', meaning: '精准检测字段缺失，绝不误伤 bikes == 0' },
      { syntax: 'BeautifulSoup(html, "html.parser")', meaning: '解析 HTML 网页 DOM 的常用第三方库（优先使用官方 API，抓取需遵守 robots.txt）' },
    ],
    sections: [
      {
        heading: '1. 嵌套 JSON 安全取值：为什么 is None 比 not 更可靠？',
        paragraphs: [
          '实际接口经常把数据分组嵌套，例如 `{"station": {"name": "北站", "inventory": {"bikes": 0, "empty_docks": 15}}}`。直接写 `data["station"]["inventory"]["bikes"]` 一旦某个中间层缺失就会触发 `KeyError`。',
          '更隐蔽的坑有两个：一是如果 JSON 里显式返回 `{"station": null}`，那么 `data.get("station", {})` 返回的是 `None` 而不是 `{}`，继续 `.get()` 会报 `AttributeError`，写成 `(data.get("station") or {})` 即可化解；二是判断缺失时必须写 **`if bikes is None:`**，如果写成 `if not bikes:`，合法的 `0` 辆车会被误判成“未知”！',
        ],
        code: {
          caption: '链式安全读取嵌套字段，精准区分 3 辆、0 辆与字段缺失',
          code: `import json

def read_bikes(body):
    data = json.loads(body)
    station = data.get("station") or {}
    inventory = station.get("inventory") or {}
    bikes = inventory.get("bikes")
    if bikes is None:
        return "可借数量：未知"
    return f"可借数量：{bikes} 辆"

samples = [
    '{"station": {"inventory": {"bikes": 3, "empty_docks": 12}}}',
    '{"station": {"inventory": {"bikes": 0, "empty_docks": 15}}}',
    '{"station": {"inventory": {"empty_docks": 15}}}',
    '{"station": null}',
]
for s in samples:
    print(read_bikes(s))`,
          output: `可借数量：3 辆
可借数量：0 辆
可借数量：未知
可借数量：未知`,
        },
      },
      {
        heading: '2. 拓展视野：官方 API vs Web Scraping（BeautifulSoup）合规边界',
        paragraphs: [
          '当目标网站没有提供结构化 JSON API 时，Python 生态常结合 `requests` 与 `BeautifulSoup` 解析公开网页 HTML（例如 `soup.find_all("table")` 提取表格）。但在动手写爬虫前，必须牢记四条工程与合规底线：',
        ],
        bullets: [
          '**优先用官方 JSON API**：网页 HTML 改版频繁且解析脆弱，有开放 API 时永远不要去刮页面。',
          '**先查 `robots.txt` 与服务条款**：尊重网站允许/禁止抓取的路径声明，绝不绕过登录墙、付费墙或验证码。',
          '**控制访问频率**：设置合理的请求间隔与超时，避免高频并发把对方服务器打垮。',
          '**严守隐私与版权边界**：不抓取个人隐私数据，公开数据引用须注明来源与采集时间。',
        ],
      },
    ],
    mistakes: [
      {
        title: '用 if not bikes 判断缺失，把 0 辆空站误报为“未知”',
        wrongCode: 'if not bikes:\n    return "未知"  # bikes = 0 时也会走进这里！',
        rightCode: 'if bikes is None:\n    return "未知"  # 只有真正缺失（None）才报未知，0 正常显示 0 辆',
        reason: '在 Python 中 0、""、[]、None 的布尔值都是 False；区分“值为 0”与“字段缺失”必须用 is None。',
      },
    ],
    exercises: [
      {
        id: 'ex-078-1',
        title: '练习 1：安全解析 3 份嵌套 JSON 并同时防住 0 值误伤与 null 崩溃',
        goal: '补全 `extract_bikes(body)`，从 `station -> inventory -> bikes` 安全取值（兼容 `station` 为 `null`），`bikes is None` 返回 `"未知"`，否则返回 `f"{bikes} 辆"`，依次打印 3 份样例结果。',
        starterCode: `import json

def extract_bikes(body):
    # 使用 (data.get(...) or {}) 链式安全取值，并用 is None 判断缺失
    pass

cases = [
    '{"station": {"inventory": {"bikes": 0, "empty_docks": 15}}}',
    '{"station": {"inventory": {"empty_docks": 15}}}',
    '{"station": null}',
]
for c in cases:
    print(extract_bikes(c))`,
        solutionCode: `import json

def extract_bikes(body):
    data = json.loads(body)
    inventory = (data.get("station") or {}).get("inventory") or {}
    bikes = inventory.get("bikes")
    if bikes is None:
        return "未知"
    return f"{bikes} 辆"

cases = [
    '{"station": {"inventory": {"bikes": 0, "empty_docks": 15}}}',
    '{"station": {"inventory": {"empty_docks": 15}}}',
    '{"station": null}',
]
for c in cases:
    print(extract_bikes(c))`,
        expectedOutput: `0 辆
未知
未知`,
      },
    ],
    takeaway: '读嵌套 JSON 用 (d.get(k) or {}) 防断链、用 is None 防误伤 0；数据获取优先官方 API，网页抓取严守合规边界。',
  },

  79: {
    episodeId: 79,
    summaryOneLiner:
      '掌握网络请求超时异常（TimeoutError）的捕获与容错降级：有缓存时展示上次记录并强制标明更新时间，无缓存时如实提示暂不可查。',
    cityConnection:
      '通信塔遇到暴雨信号中断时，大屏不能直接崩溃白屏，也不能偷偷拿 15 分钟前的旧数字冒充实时数据——必须优雅降级并亮出时间戳。',
    objectives: [
      '理解网络 I/O 为什么必须设置超时并在超时后抛出/捕获 TimeoutError',
      '掌握带时间戳的本地缓存字典设计：请求成功刷新缓存，超时失败按缓存兜底',
      '牢记时效性数据原则：降级展示旧数据时必须明确标出“上次更新时间”，无缓存时如实提示暂不可查',
    ],
    syntaxCards: [
      { syntax: 'raise TimeoutError("连接超时")', meaning: '当远程请求超过等待上限时触发超时异常' },
      { syntax: 'cache[station_id] = {"bikes": n, "updated_at": t}', meaning: '缓存字典同时保存业务值与更新时间，缺一不可' },
      { syntax: 'if old is not None:', meaning: '检查该站点是否有历史缓存（兼容缓存中 bikes == 0 的情况）' },
    ],
    sections: [
      {
        heading: '1. 超时后的两种降级分支',
        paragraphs: [
          '真实网络请求（如 `requests.get(url, timeout=3)`）随时可能因为抖动或拥塞卡死。设好超时上限后，一旦触发 `TimeoutError`，程序应立即切入**降级策略（Fallback）**：',
        ],
        table: {
          headers: ['缓存状态', '正确展示方式', '错误做法（禁止）'],
          rows: [
            ['有历史缓存', '`北站：上次记录 4 辆（更新于 08:20）`', '隐瞒已断线，直接把 08:20 的旧数据标成“实时 4 辆”'],
            ['无历史缓存', '`南站：暂不可查`', '程序未捕获异常崩溃，或随手编造一个 `0 辆`'],
          ],
        },
      },
      {
        heading: '2. 完整流程：正常刷新 → 超时降级 → 恢复更新',
        paragraphs: [
          '当网络恢复后，下一次成功响应会自动覆盖旧缓存，信息牌无缝切回实时状态：',
        ],
        code: {
          caption: '模拟站点在线、断线缓存降级与无缓存站点超时',
          code: `def fetch_live(station_id, online=True):
    if not online:
        raise TimeoutError("连接超时")
    return {"bikes": 4, "updated_at": "08:20"}

cache = {}

def query_station(station_id, online=True):
    try:
        fresh = fetch_live(station_id, online=online)
        cache[station_id] = fresh
        return f"{station_id}：可借 {fresh['bikes']} 辆（实时 {fresh['updated_at']}）"
    except TimeoutError:
        old = cache.get(station_id)
        if old is not None:
            return f"{station_id}：上次记录 {old['bikes']} 辆（更新于 {old['updated_at']}）"
        return f"{station_id}：暂不可查"

print(query_station("北站", online=True))
print(query_station("北站", online=False))
print(query_station("南站", online=False))`,
          output: `北站：可借 4 辆（实时 08:20）
北站：上次记录 4 辆（更新于 08:20）
南站：暂不可查`,
        },
      },
    ],
    mistakes: [
      {
        title: '缓存里只存了车辆数，没存 updated_at 时间戳',
        wrongCode: 'cache["北站"] = 4  # 断线后只能说“有 4 辆”，用户不知道这是 1 分钟前还是 3 小时前！',
        rightCode: 'cache["北站"] = {"bikes": 4, "updated_at": "08:20"}',
        reason: '对于随时间动态变化的数据，更新时间本身就是答案不可分割的一部分。',
      },
    ],
    exercises: [
      {
        id: 'ex-079-1',
        title: '练习 1：模拟连续 3 步“在线 → 超时降级 → 恢复更新”',
        goal: '补全 `query_step(station_id, snapshot, cache)`：若 `snapshot is None` 抛出并捕获 `TimeoutError`（有缓存返回 `f"缓存 {old[\'bikes\']} 辆（更新于 {old[\'updated_at\']}）"`，无缓存返回 `"暂不可查"`），否则刷新缓存并返回 `f"实时 {snapshot[\'bikes\']} 辆（{snapshot[\'updated_at\']}）"`。',
        starterCode: `snapshots = [
    {"bikes": 4, "updated_at": "08:20"},
    None,
    {"bikes": 2, "updated_at": "08:35"},
]
cache = {}

def query_step(station_id, snapshot, cache):
    # 补充 try/except TimeoutError 与缓存更新/降级逻辑
    pass

for snap in snapshots:
    print(query_step("北站", snap, cache))`,
        solutionCode: `snapshots = [
    {"bikes": 4, "updated_at": "08:20"},
    None,
    {"bikes": 2, "updated_at": "08:35"},
]
cache = {}

def query_step(station_id, snapshot, cache):
    try:
        if snapshot is None:
            raise TimeoutError("连接超时")
        cache[station_id] = snapshot
        return f"实时 {snapshot['bikes']} 辆（{snapshot['updated_at']}）"
    except TimeoutError:
        old = cache.get(station_id)
        if old is not None:
            return f"缓存 {old['bikes']} 辆（更新于 {old['updated_at']}）"
        return "暂不可查"

for snap in snapshots:
    print(query_step("北站", snap, cache))`,
        expectedOutput: `实时 4 辆（08:20）
缓存 4 辆（更新于 08:20）
实时 2 辆（08:35）`,
      },
    ],
    takeaway: '超时不可怕，隐瞒和编造才可怕：有缓存就标明时间降级展示，无缓存就坦诚告知暂不可查。',
  },

  80: {
    episodeId: 80,
    summaryOneLiner:
      '综合实战：用正常、空站、404、缺字段、超时五类边界用例做 API 接口契约验收，拒绝在异常时顺手编造假数据，交付全城实时站况牌。',
    cityConnection:
      '第十六章章末实战「通信塔总控大屏」：把 AI 初版站况牌放进四类回信考场一测，立刻抓出它把 404 和超时都伪装成 0 辆的致命问题，重构出合格的契约版站况牌。',
    objectives: [
      '掌握 API 客户端验收清单：字段路径、数值单位、更新时间与异常状态四重核验',
      '识别 AI 或草稿代码最容易犯的“静默吞错”陷阱（把 404/超时/缺字段一律默认成 0）',
      '整合状态码校验、嵌套 JSON 校验与带时间戳缓存降级，输出稳定可信的站况牌',
    ],
    syntaxCards: [
      { syntax: 'if bikes is None or not updated_at:', meaning: '契约完整性校验：关键业务值或时间戳任一缺失都拒收' },
      { syntax: 'cache[sid] = {"name": ..., "bikes": ..., "updated_at": ...}', meaning: '仅在契约校验全部通过后才写入可信缓存' },
    ],
    sections: [
      {
        heading: '1. 四类回信契约验收矩阵',
        paragraphs: [
          '验收任何对接外部 API 的程序（尤其是 AI 生成的草稿），绝不能只测一条 200 正常数据就宣布完工，必须用下面四类边界回信逐一拷打：',
        ],
        table: {
          headers: ['测试站点', '模拟回信', 'AI 偷懒草稿（❌ 伪造数据）', '契约验收版（✅ 真实准确）'],
          rows: [
            ['`north`（正常）', '`200` + `bikes: 5` + `08:30`', '`north：5 辆`（丢时间）', '`北站：可借 5 辆（实时 08:30）`'],
            ['`west`（空站）', '`200` + `bikes: 0` + `08:30`', '`west：0 辆`', '`西站：空站 0 辆（实时 08:30）`'],
            ['`ghost`（未知）', '`404` + `not found`', '`ghost：0 辆` ❌ 误导', '`ghost：未找到该站点`'],
            ['`south`（超时）', '`TimeoutError`（无/有缓存）', '`south：0 辆` ❌ 编造', '无缓存报超时；有缓存报上次记录及时间'],
          ],
        },
      },
      {
        heading: '2. 站况牌完整契约实现',
        paragraphs: [
          '将“超时捕获 → 状态码分流 → 嵌套字段校验 → 刷新缓存 → 格式化输出”串成标准流水线：',
        ],
        code: {
          caption: '全城站况牌四类回信契约验收',
          code: `import json

MOCK_RESPONSES = {
    "north": {
        "status": 200,
        "body": '{"station": {"name": "北站", "inventory": {"bikes": 5}}, "updated_at": "08:30"}',
    },
    "west": {
        "status": 200,
        "body": '{"station": {"name": "西站", "inventory": {"bikes": 0}}, "updated_at": "08:30"}',
    },
    "ghost": {"status": 404, "body": '{"error": "not found"}'},
}

def render_station(sid, cache, timeout_ids=()):
    if sid in timeout_ids:
        old = cache.get(sid)
        if old is not None:
            return f"{old['name']}：上次记录 {old['bikes']} 辆（更新于 {old['updated_at']}）"
        return f"{sid}：暂不可查（请求超时）"

    res = MOCK_RESPONSES.get(sid, {"status": 404, "body": '{"error": "not found"}'})
    if res["status"] == 404:
        return f"{sid}：未找到该站点"
    if res["status"] != 200:
        return f"{sid}：服务异常({res['status']})"

    data = json.loads(res["body"])
    station = data.get("station") or {}
    name = station.get("name", sid)
    bikes = (station.get("inventory") or {}).get("bikes")
    updated_at = data.get("updated_at")
    if bikes is None or not updated_at:
        return f"{name}：数据缺失，暂不可查"

    cache[sid] = {"name": name, "bikes": bikes, "updated_at": updated_at}
    if bikes == 0:
        return f"{name}：空站 0 辆（实时 {updated_at}）"
    return f"{name}：可借 {bikes} 辆（实时 {updated_at}）"

cache = {"south": {"name": "南站", "bikes": 2, "updated_at": "08:15"}}
for sid in ("north", "west", "ghost", "south"):
    print(render_station(sid, cache, timeout_ids=("south",)))`,
          output: `北站：可借 5 辆（实时 08:30）
西站：空站 0 辆（实时 08:30）
ghost：未找到该站点
南站：上次记录 2 辆（更新于 08:15）`,
        },
      },
    ],
    mistakes: [
      {
        title: '缺字段或格式损坏的数据也写入了缓存',
        wrongCode: 'cache[sid] = data  # 还没校验 bikes 和 updated_at 就存入缓存，污染后续降级结果！',
        rightCode: 'if bikes is None or not updated_at:\n    return f"{name}：数据缺失，暂不可查"\ncache[sid] = {"name": name, "bikes": bikes, "updated_at": updated_at}',
        reason: '只有通过契约校验的完整数据才有资格进入缓存，否则一次脏响应会把好的历史缓存覆盖掉。',
      },
    ],
    exercises: [
      {
        id: 'ex-080-1',
        title: '练习 1：验收包含“缺时间戳”与“超时无缓存”的五类边界回信',
        goal: '在 `render_station` 中补全缺字段拦截（`bikes is None or not updated_at` 返回 `f"{name}：数据缺失，暂不可查"`），依次打印 `north`、`west`、`broken`、`ghost`、`south` 的输出。',
        starterCode: `import json

RESPONSES = {
    "north": {"status": 200, "body": '{"station": {"name": "北站", "inventory": {"bikes": 5}}, "updated_at": "08:30"}'},
    "west": {"status": 200, "body": '{"station": {"name": "西站", "inventory": {"bikes": 0}}, "updated_at": "08:30"}'},
    "broken": {"status": 200, "body": '{"station": {"name": "东站", "inventory": {"bikes": 3}}}'},
    "ghost": {"status": 404, "body": '{"error": "not found"}'},
}

def render_station(sid, timeout_ids=()):
    if sid in timeout_ids:
        return f"{sid}：暂不可查（请求超时）"
    res = RESPONSES.get(sid, {"status": 404, "body": '{"error": "not found"}'})
    if res["status"] == 404:
        return f"{sid}：未找到该站点"
    data = json.loads(res["body"])
    station = data.get("station") or {}
    name = station.get("name", sid)
    bikes = (station.get("inventory") or {}).get("bikes")
    updated_at = data.get("updated_at")
    # 补充缺字段校验与正常/空站返回
    pass

for sid in ("north", "west", "broken", "ghost", "south"):
    print(render_station(sid, timeout_ids=("south",)))`,
        solutionCode: `import json

RESPONSES = {
    "north": {"status": 200, "body": '{"station": {"name": "北站", "inventory": {"bikes": 5}}, "updated_at": "08:30"}'},
    "west": {"status": 200, "body": '{"station": {"name": "西站", "inventory": {"bikes": 0}}, "updated_at": "08:30"}'},
    "broken": {"status": 200, "body": '{"station": {"name": "东站", "inventory": {"bikes": 3}}}'},
    "ghost": {"status": 404, "body": '{"error": "not found"}'},
}

def render_station(sid, timeout_ids=()):
    if sid in timeout_ids:
        return f"{sid}：暂不可查（请求超时）"
    res = RESPONSES.get(sid, {"status": 404, "body": '{"error": "not found"}'})
    if res["status"] == 404:
        return f"{sid}：未找到该站点"
    data = json.loads(res["body"])
    station = data.get("station") or {}
    name = station.get("name", sid)
    bikes = (station.get("inventory") or {}).get("bikes")
    updated_at = data.get("updated_at")
    if bikes is None or not updated_at:
        return f"{name}：数据缺失，暂不可查"
    if bikes == 0:
        return f"{name}：空站 0 辆（实时 {updated_at}）"
    return f"{name}：可借 {bikes} 辆（实时 {updated_at}）"

for sid in ("north", "west", "broken", "ghost", "south"):
    print(render_station(sid, timeout_ids=("south",)))`,
        expectedOutput: `北站：可借 5 辆（实时 08:30）
西站：空站 0 辆（实时 08:30）
东站：数据缺失，暂不可查
ghost：未找到该站点
south：暂不可查（请求超时）`,
      },
    ],
    takeaway: '验收任何接口程序，拿空值、404、缺字段和超时四类边界考它——合格的程序绝不在信息缺失时编造假答案。',
  },

  // =========================================================================
  // 第十七章：数据筛选、排序汇总与图表可视化（气象站，Ep 81–85）
  // =========================================================================
  81: {
    episodeId: 81,
    summaryOneLiner:
      '掌握列表推导式（含 if 过滤与嵌套推导）、字典/集合推导式，并用“起点前、起点上、终点上”三条边界记录严格核对半开区间 [07:00, 09:00)。',
    cityConnection:
      '来到第 17 站「气象站」：数据分析师要从全天站况日志里精准抽出早高峰样本——用一行列表推导式筛出区间，再拿 06:59、07:00、09:00 核对边界绝不重算。',
    objectives: [
      '熟练编写带 if 条件的列表推导式，理解它与普通 for 循环 append 的完全等价性',
      '掌握字典推导式、集合推导式以及两层嵌套列表推导式的常见写法与可读性边界',
      '学会使用左闭右开区间（start <= t < end）划定时段，避免 09:00 被前后两个时段重复统计',
    ],
    syntaxCards: [
      { syntax: '[expr for x in items if cond]', meaning: '列表推导式：遍历、过滤并收集新列表' },
      { syntax: '{k: v for k, v in pairs}', meaning: '字典推导式：快速构造或转换键值映射' },
      { syntax: '{x for x in items}', meaning: '集合推导式：一步提取并自动去重' },
      { syntax: '"07:00" <= t < "09:00"', meaning: '链式比较表达左闭右开半开区间 [07:00, 09:00)' },
    ],
    sections: [
      {
        heading: '1. 三种推导式与嵌套展平',
        paragraphs: [
          '**推导式（Comprehension）**是 Python 最具代表性的简洁表达，能把“创建空容器 → 循环遍历 → 条件过滤 → 追加元素”浓缩成高可读性的一行。',
        ],
        table: {
          headers: ['类型', '语法模板', '典型用途'],
          rows: [
            ['列表推导式', '`[r["time"] for r in logs if r["bikes"] > 0]`', '按条件过滤并提取字段列表'],
            ['嵌套推导式', '`[x for row in matrix for x in row]`', '将二维列表展平为一维列表（外层循环在前，内层在后）'],
            ['集合推导式', '`{r["station"] for r in logs}`', '快速提取日志里出现过的所有不重复站名'],
            ['字典推导式', '`{s: 0 for s in stations}`', '批量初始化站点计数器或做键值变换'],
          ],
        },
      },
      {
        heading: '2. 为什么时段筛选推荐半开区间 [07:00, 09:00)？',
        paragraphs: [
          '如果早高峰写成 `<= "09:00"`，紧接着上午时段又写成 `>= "09:00"`，那么 `09:00` 这条记录就会在两个时段被**重复计算两次**！',
          '采用**左闭右开（半开区间）** `"07:00" <= t < "09:00"` 与 `"09:00" <= t < "12:00"`，相邻区间严丝合缝，既不漏也不重。写完推导式后，务必拿 `06:59`、`07:00`、`09:00` 三条边界样本核对结果。',
        ],
        code: {
          caption: '用列表/集合/字典推导式处理早高峰日志并核对半开区间边界',
          code: `records = [
    {"time": "06:59", "station": "北站", "bikes": 5},
    {"time": "07:00", "station": "北站", "bikes": 2},
    {"time": "08:10", "station": "广场站", "bikes": 1},
    {"time": "09:00", "station": "北站", "bikes": 4},
]

rush_times = [r["time"] for r in records if "07:00" <= r["time"] < "09:00"]
unique_stations = sorted({r["station"] for r in records})
init_counts = {s: 0 for s in unique_stations}

# 嵌套推导式：将分组的二维车数展平
batches = [[2, 1], [4]]
flat_bikes = [b for group in batches for b in group]

print("早高峰时间:", rush_times)
print("站点初始化:", init_counts)
print("展平车数:", flat_bikes)`,
          output: `早高峰时间: ['07:00', '08:10']
站点初始化: {'北站': 0, '广场站': 0}
展平车数: [2, 1, 4]`,
        },
      },
    ],
    mistakes: [
      {
        title: '把半开区间误写成两端闭合导致 09:00 混入早高峰',
        wrongCode: '[r["time"] for r in records if "07:00" <= r["time"] <= "09:00"]  # 包含了 09:00！',
        rightCode: '[r["time"] for r in records if "07:00" <= r["time"] < "09:00"]',
        reason: '相邻时段划分应统一使用左闭右开 [start, end)，避免整点记录跨段重复统计。',
      },
      {
        title: '在列表推导式里强行塞入 3 层以上复杂逻辑',
        wrongCode: '# 过度嵌套的推导式难以阅读与调试',
        rightCode: '# 超过两层循环或复杂多分支时，拆回清晰的多行 for 循环',
        reason: '推导式的目标是更清晰而不是炫技；可读性下降时应果断改回常规循环。',
      },
    ],
    exercises: [
      {
        id: 'ex-081-1',
        title: '练习 1：用推导式筛出早高峰记录、去重站名并展平观测值',
        goal: '从 `records` 中用列表推导式提取 `[07:00, 09:00)` 的时间列表 `rush_times`，用集合推导式提取早高峰出现过的站名（排序后打印），再把 `nested = [[0, 2], [3, 5]]` 展平为一维列表并打印。',
        starterCode: `records = [
    {"time": "06:59", "station": "南站", "bikes": 5},
    {"time": "07:00", "station": "北站", "bikes": 2},
    {"time": "08:15", "station": "广场站", "bikes": 1},
    {"time": "08:45", "station": "北站", "bikes": 0},
    {"time": "09:00", "station": "南站", "bikes": 4},
]
nested = [[0, 2], [3, 5]]

# 1. rush_times = ...
# 2. rush_stations = sorted(...)
# 3. flat = ...
`,
        solutionCode: `records = [
    {"time": "06:59", "station": "南站", "bikes": 5},
    {"time": "07:00", "station": "北站", "bikes": 2},
    {"time": "08:15", "station": "广场站", "bikes": 1},
    {"time": "08:45", "station": "北站", "bikes": 0},
    {"time": "09:00", "station": "南站", "bikes": 4},
]
nested = [[0, 2], [3, 5]]

rush_times = [r["time"] for r in records if "07:00" <= r["time"] < "09:00"]
rush_stations = sorted({r["station"] for r in records if "07:00" <= r["time"] < "09:00"})
flat = [x for row in nested for x in row]

print(rush_times)
print(rush_stations)
print(flat)`,
        expectedOutput: `['07:00', '08:15', '08:45']
['北站', '广场站']
[0, 2, 3, 5]`,
      },
    ],
    takeaway: '列表/集合/字典推导式把过滤与收集写在一行；写完时段筛选必用起点前、起点上、终点上三条边界样本核对。',
  },

  82: {
    episodeId: 82,
    summaryOneLiner:
      '掌握 sorted() 非破坏性排序、lambda 匿名函数与多字段元组排序键（key=lambda x: (x["bikes"], x["station"])），并对比内置高阶函数 map() 与 filter()。',
    cityConnection:
      '气象站要把多座车站按“余车最少优先”排补车榜，且不能破坏原始观测表；当两站余车相同时，用元组排序键定好第二顺位规则，榜单每次运行都稳定一致。',
    objectives: [
      '掌握 sorted(iterable, key=..., reverse=...) 与 list.sort() 的区别：前者返回新列表、不改原数据',
      '熟练使用 lambda 匿名函数编写单字段与多字段元组排序键（处理并列次序）',
      '理解高阶函数 map() / filter() 的用法，并知道何时优先使用更地道的列表推导式',
    ],
    syntaxCards: [
      { syntax: 'sorted(items, key=lambda x: x["bikes"])', meaning: '按 bikes 升序返回新列表，原列表 items 保持不变' },
      { syntax: 'key=lambda x: (x["bikes"], x["station"])', meaning: '多字段元组键：先比 bikes，相同时再按 station 排序' },
      { syntax: 'reverse=True', meaning: '降序排列（数值从大到小）' },
      { syntax: 'map(fn, xs) / filter(fn, xs)', meaning: '高阶函数：分别对每个元素做映射变换或按谓词过滤（返回惰性迭代器）' },
    ],
    sections: [
      {
        heading: '1. sorted() + lambda 多字段排序键',
        paragraphs: [
          '当列表元素是字典（如 `{"station": "北站", "bikes": 1}`）时，Python 不知道该按哪个键比大小，直接 `sorted(stations)` 会报 `TypeError`。通过 `key=` 传入一个**提取比较键的函数**（具名函数或简短的 `lambda`），就能精准指定排序依据。',
          '当多个站点余车数打平时，让 `key` 返回一个**元组**，例如 `lambda s: (s["bikes"], -s["docks"], s["station"])`：先按可借车数升序，若相同再按空车位降序（数值取负），最后按站名升序，确保顺序完全可复现。',
        ],
        code: {
          caption: '用 sorted() 与多字段 lambda 元组键排补车榜（不改原表）',
          code: `stations = [
    {"station": "广场站", "bikes": 4, "docks": 10},
    {"station": "南站", "bikes": 1, "docks": 8},
    {"station": "北站", "bikes": 1, "docks": 14},
]

# 先按余车升序，平局按空车位降序（-docks），再按站名升序
ranked = sorted(stations, key=lambda s: (s["bikes"], -s["docks"], s["station"]))
print("补车榜:", [(s["station"], s["bikes"], s["docks"]) for s in ranked])
print("原表首项未变:", stations[0]["station"])`,
          output: `补车榜: [('北站', 1, 14), ('南站', 1, 8), ('广场站', 4, 10)]
原表首项未变: 广场站`,
        },
      },
      {
        heading: '2. 高阶函数 map / filter 与列表推导式对比',
        paragraphs: [
          '像 `sorted`、`map`、`filter` 这样接收函数作为参数的函数称为**高阶函数（Higher-Order Function）**。`map` 和 `filter` 返回惰性迭代器，通常需要包一层 `list(...)` 查看：',
        ],
        table: {
          headers: ['目标', '高阶函数写法（map / filter）', 'Python 推荐写法（列表推导式）'],
          rows: [
            ['提取站名', '`list(map(lambda s: s["station"], stations))`', '`[s["station"] for s in stations]`'],
            ['筛缺车站', '`list(filter(lambda s: s["bikes"] <= 2, stations))`', '`[s for s in stations if s["bikes"] <= 2]`'],
            ['适用建议', '已有现成函数如 `map(int, texts)` 时非常简洁', '需要同时过滤+变换或配合 `lambda` 时更直观易读'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '误把 list.sort() 的返回值赋给新变量',
        wrongCode: 'ranked = stations.sort(key=lambda s: s["bikes"])\nprint(ranked)  # 输出 None！且原列表被原地改乱了',
        rightCode: 'ranked = sorted(stations, key=lambda s: s["bikes"])',
        reason: 'list.sort() 是原地排序并返回 None；需要保留原列表并获得新榜单时请始终用 sorted()。',
      },
    ],
    exercises: [
      {
        id: 'ex-082-1',
        title: '练习 1：用多字段 lambda 排序键排出缺车榜并筛选急需补车站',
        goal: '对给定 `stations` 用 `sorted()` 排序（先按 `bikes` 升序，平局按 `station` 升序），打印 `[(s["station"], s["bikes"]) for s in ranked]`；再用 `filter`（或列表推导式）提取 `bikes <= 2` 的站名列表并打印。',
        starterCode: `stations = [
    {"station": "西站", "bikes": 2},
    {"station": "南站", "bikes": 5},
    {"station": "北站", "bikes": 2},
    {"station": "广场站", "bikes": 0},
]
# 1. 按 (bikes, station) 升序排序
# 2. 筛选 bikes <= 2 的站名列表（保持排序后顺序）
`,
        solutionCode: `stations = [
    {"station": "西站", "bikes": 2},
    {"station": "南站", "bikes": 5},
    {"station": "北站", "bikes": 2},
    {"station": "广场站", "bikes": 0},
]
ranked = sorted(stations, key=lambda s: (s["bikes"], s["station"]))
urgent = [s["station"] for s in filter(lambda s: s["bikes"] <= 2, ranked)]
print([(s["station"], s["bikes"]) for s in ranked])
print(urgent)`,
        expectedOutput: `[('广场站', 0), ('北站', 2), ('西站', 2), ('南站', 5)]
['广场站', '北站', '西站']`,
      },
    ],
    takeaway: 'sorted() 不改原表，lambda 元组键让多字段排序规则透明且可复现；已有函数用 map，组合筛选变换首选列表推导式。',
  },

  83: {
    episodeId: 83,
    summaryOneLiner:
      '掌握标准库 statistics（mean / median / mode / stdev），识破跨时段混算导致的“均值陷阱”，并建立 NumPy 与 Pandas 数据分析生态的清晰认知。',
    cityConnection:
      '气象站报表写着“北站全天平均有 3 辆车”，但早高峰市民却一辆也借不到——拆开早高峰与下午两个时段分别汇总，才看清真正的结构性缺口。',
    objectives: [
      '熟练调用 statistics.mean()、median()、mode()、stdev() 刻画数据的集中趋势与波动程度',
      '理解“均值陷阱”：跨时段混算或极端离群值会抹平真实缺口，必须先分组/分时段再统计',
      '了解 Python 数据科学生态分工：标准库 statistics vs NumPy（数值数组）vs Pandas（表格分析）',
    ],
    syntaxCards: [
      { syntax: 'statistics.mean(xs) / median(xs)', meaning: '算术平均数 / 中位数（抗极端值干扰）' },
      { syntax: 'statistics.mode(xs) / stdev(xs)', meaning: '众数（出现最频繁的值）/ 样本标准差（衡量离散波动）' },
      { syntax: 'NumPy / Pandas', meaning: '大规模向量数值计算（ndarray）与二维表格数据分析（DataFrame）的核心三方库' },
    ],
    sections: [
      {
        heading: '1. statistics 四大统计指标与均值陷阱',
        paragraphs: [
          '如果北站早高峰两次观测都是 `0` 辆，下午两次都是 `6` 辆，把四条混在一起算 `statistics.mean([0, 0, 6, 6])` 会得到漂亮的 `3` 辆——可早高峰通勤者看到的是空荡荡的车桩！',
          '除了**先分时段再算均值**，还可以同时看**中位数（`median`）**和**标准差（`stdev`）**：当标准差很大时，说明数据波动剧烈，单看一个平均数极易产生误判。',
        ],
        code: {
          caption: '拆解早高峰与下午均值，并用 stdev 暴露剧烈波动',
          code: `import statistics

logs = [
    {"time": "07:30", "bikes": 0},
    {"time": "08:15", "bikes": 0},
    {"time": "14:00", "bikes": 6},
    {"time": "15:00", "bikes": 6},
]

all_bikes = [r["bikes"] for r in logs]
morning = [r["bikes"] for r in logs if "07:00" <= r["time"] < "09:00"]
afternoon = [r["bikes"] for r in logs if "13:00" <= r["time"] < "17:00"]

print(f"全天均值: {statistics.mean(all_bikes)}, 标准差: {statistics.stdev(all_bikes):.2f}")
print(f"早高峰均值: {statistics.mean(morning)}, 下午均值: {statistics.mean(afternoon)}")`,
          output: `全天均值: 3, 标准差: 3.46
早高峰均值: 0, 下午均值: 6`,
        },
      },
      {
        heading: '2. 进阶生态定位：statistics、NumPy 与 Pandas 怎么选？',
        paragraphs: [
          '在真实的数据科学项目中，随着数据规模扩大，工具会按以下梯度演进：',
        ],
        table: {
          headers: ['工具库', '核心数据结构', '擅长场景'],
          rows: [
            ['`statistics`（内置）', 'Python 原生 `list`', '零依赖、轻量脚本、几十到数千条记录的日常统计'],
            ['`NumPy`（三方）', '多维同构数组 `ndarray`', '百万级矩阵运算、向量化加减乘除、科学计算底层引擎'],
            ['`Pandas`（三方）', '带列名表格 `DataFrame` / `Series`', '读 CSV/Excel、缺值清洗、`groupby` 多维透视与时间序列分析'],
          ],
        },
      },
    ],
    mistakes: [
      {
        title: '对空列表调用 statistics.mean([]) 或单元素列表调用 stdev([5])',
        wrongCode: 'statistics.mean([])   # StatisticsError: mean requires at least one data point\nstatistics.stdev([5]) # StatisticsError: variance requires at least two data points',
        rightCode: 'avg = statistics.mean(xs) if xs else None\nsd = statistics.stdev(xs) if len(xs) >= 2 else 0.0',
        reason: '均值至少需要 1 个样本，样本标准差（除以 n-1）至少需要 2 个样本，调用前必须做好长度守卫。',
      },
    ],
    exercises: [
      {
        id: 'ex-083-1',
        title: '练习 1：对比受极端值拉高的 mean 与稳健的 median',
        goal: '对一组含离群值的观测 `samples = [1, 2, 2, 3, 22]`，依次计算并打印 `mean`、`median`、`mode` 以及保留两位小数的 `stdev`（格式严格按示例）。',
        starterCode: `import statistics

samples = [1, 2, 2, 3, 22]
# 计算并打印 mean, median, mode, stdev（保留2位小数）
`,
        solutionCode: `import statistics

samples = [1, 2, 2, 3, 22]
print("mean:", statistics.mean(samples))
print("median:", statistics.median(samples))
print("mode:", statistics.mode(samples))
print(f"stdev: {statistics.stdev(samples):.2f}")`,
        expectedOutput: `mean: 6
median: 2
mode: 2
stdev: 8.97`,
      },
    ],
    takeaway: '平均数只描述你放进去的那一批样本；跨时段混算会抹平缺口，善用分组、median 与 stdev 揭开真实分布。',
  },

  84: {
    episodeId: 84,
    summaryOneLiner:
      '掌握柱状图可视化的三条防误导铁律：标签与数值结构绑定防错位、纵轴坚持零基线防夸大倍率、标题/坐标轴必标单位，并熟悉 Matplotlib 基础绘图骨架。',
    cityConnection:
      '气象站把各站余量画成柱状图贴上公告栏：一旦站名列表和数字列表分开排序就会张冠李戴，一旦把纵轴截到 3 就会让 6 辆看起来像 4 辆的 3 倍！',
    objectives: [
      '杜绝两个平行列表各自排序导致的“标签-数值错位”事故，始终按字典/元组记录整体排序',
      '用数学倍率理解为什么柱状图纵轴必须从 0 起步（零基线原则）并清晰标注单位',
      '熟悉 Matplotlib 绘制柱状图的核心 API（plt.bar / plt.ylim(bottom=0) / plt.ylabel）并能用纯文本图表做快速核对',
    ],
    syntaxCards: [
      { syntax: 'sorted(records, key=lambda r: r["station"])', meaning: '把标签和数值装在同一字典里一起排序，彻底杜绝错位' },
      { syntax: 'plt.bar(names, values)', meaning: 'Matplotlib 绘制柱状图（需配合 plt.ylim(bottom=0) 锁死零基线）' },
      { syntax: 'plt.ylabel("可借数量（辆）")', meaning: '在坐标轴与标题中明确写出统计时段与计量单位' },
    ],
    sections: [
      {
        heading: '1. 柱状图三大常见陷阱与防错清单',
        paragraphs: [
          '一张看似专业漂亮的图表，如果违背下面任意一条，就会比没有图更具误导性：',
        ],
        table: {
          headers: ['陷阱', '错误表现', '正确规范'],
          rows: [
            ['标签与数值错位', '把 `names` 和 `bikes` 分开存两个列表，只排了一个', '存入 `[{"station": ..., "bikes": ...}]` 整体排序后再解包'],
            ['截断纵轴（非零基线）', '4 辆与 6 辆原本是 1.5 倍，把基线截到 3 后视觉变成 `(6-3)/(4-3) = 3.0` 倍！', '柱状图靠长度比大小，必须设置 `ylim(bottom=0)` 从 0 起画'],
            ['缺失单位与时段', '只写标题“各站余量”，纵轴光秃秃写数字', '写清时段、单位与基线，例如“08:10 各站余量（单位：辆，基线：0）”'],
          ],
        },
      },
      {
        heading: '2. 绑定排序核对 + Matplotlib 绘图对照',
        paragraphs: [
          '在本地安装了 `matplotlib` 时，标准绘图骨架是：`plt.bar(names, values)`、`plt.ylim(bottom=0)`、`plt.ylabel("可借数量（辆）")`、`plt.title("08:10 各站余量")`。在无 GUI 的终端或浏览器里，我们用纯 Python 零基线字符柱状图验证完全相同的绑定逻辑：',
        ],
        code: {
          caption: '绑定记录整体排序、绘制零基线文本柱状图并回查原记录',
          code: `records = [
    {"station": "北站", "bikes": 1},
    {"station": "广场站", "bikes": 4},
    {"station": "南站", "bikes": 6},
]

# 整体排序，标签与数值永远绑定在一起
reordered = sorted(records, key=lambda r: r["station"])

print("08:10 各站余量（单位：辆，基线：0）")
for r in reordered:
    print(f"{r['station']:<3} | {'#' * r['bikes']} ({r['bikes']} 辆)")

# 对比零基线与截断基线的视觉倍率差异
ratio_zero = (6 - 0) / (4 - 0)
ratio_cut = (6 - 3) / (4 - 3)
print(f"零基线倍率: {ratio_zero:.1f} 倍 vs 截断基线倍率: {ratio_cut:.1f} 倍")`,
          output: `08:10 各站余量（单位：辆，基线：0）
北站  | # (1 辆)
南站  | ###### (6 辆)
广场站 | #### (4 辆)
零基线倍率: 1.5 倍 vs 截断基线倍率: 3.0 倍`,
        },
      },
    ],
    mistakes: [
      {
        title: '把站名列表和数值列表拆开维护，排序或过滤时只动了一个',
        wrongCode: 'names = sorted(["北站", "广场站", "南站"])\nbikes = [1, 4, 6]  # 南站被错配成了 4 辆！',
        rightCode: 'records = sorted(records, key=lambda r: r["station"])\nnames = [r["station"] for r in records]\nbikes = [r["bikes"] for r in records]',
        reason: '永远把同一对象的标签与数值绑在一条记录里做筛选和排序，直到绘图前的最后一刻再拆成两列。',
      },
    ],
    exercises: [
      {
        id: 'ex-084-1',
        title: '练习 1：按余量升序绑定绘图并抽查核对原记录一致',
        goal: '将 `records` 按 `bikes` 升序整体排序，打印零基线字符柱状图（每行格式 `f"{r[\'station\']}: {\'#\' * r[\'bikes\']} ({r[\'bikes\']} 辆)"`），并把排序后“广场站”的数值回查原列表，打印 `抽查广场站一致: True`。',
        starterCode: `records = [
    {"station": "南站", "bikes": 6},
    {"station": "广场站", "bikes": 4},
    {"station": "北站", "bikes": 1},
]
# 1. 按 bikes 升序整体排序
# 2. 打印每站零基线柱状图
# 3. 回查核对广场站数值与原表一致并打印
`,
        solutionCode: `records = [
    {"station": "南站", "bikes": 6},
    {"station": "广场站", "bikes": 4},
    {"station": "北站", "bikes": 1},
]
ordered = sorted(records, key=lambda r: r["bikes"])
for r in ordered:
    print(f"{r['station']}: {'#' * r['bikes']} ({r['bikes']} 辆)")

picked = [r["bikes"] for r in ordered if r["station"] == "广场站"][0]
origin = [r["bikes"] for r in records if r["station"] == "广场站"][0]
print("抽查广场站一致:", picked == origin)`,
        expectedOutput: `北站: # (1 辆)
广场站: #### (4 辆)
南站: ###### (6 辆)
抽查广场站一致: True`,
      },
    ],
    takeaway: '看图三步核对：纵轴是否从 0 起步、标题与坐标轴有没有写清单位、随机抽一根柱子回查原记录是否一致。',
  },

  85: {
    episodeId: 85,
    summaryOneLiner:
      '综合实战：构建可复核的早高峰补车决策报告——公开排序规则、显式标注缺失观测站点的证据边界，并妥善处理多站并列最少的平局情况。',
    cityConnection:
      '第十七章章末实战「气象站调度建议书」：当北站因传感器断线缺失数据时，系统绝不能把广场站说成“全城最缺车”，而要清楚标出“仅限已观测站，缺失：北站”。',
    objectives: [
      '将半开区间筛选、分站均值汇总、多字段排序与零基线图表串联成完整分析管道',
      '学会在决策输出中明确列出“缺失站点 / 证据范围”，守住“建议不越界”底线',
      '正确处理极值并列（多站同为最小值）以及观测数据完全为空的边界场景',
    ],
    syntaxCards: [
      { syntax: 'missing = [s for s in all_stations if s not in observed]', meaning: '对比全量站点清单与实际观测字典，自动检出缺失站点' },
      { syntax: 'winners = [s for s, b in ranked if b == min_bikes]', meaning: '提取所有达到最小值的并列站点，绝不偷偷只取 ranked[0]' },
    ],
    sections: [
      {
        heading: '1. 可复核决策的三条底线',
        paragraphs: [
          '数据驱动决策最容易翻车的地方不在算错加减法，而在于**隐瞒前提、吞掉平局、越界推论**：',
        ],
        bullets: [
          '**规则公开**：写明“按早高峰 [07:00, 09:00) 各站平均可借车数升序，优先补最少站点”。',
          '**并列明示**：如果北站和南站并列都是 `1` 辆，不能只挑排在前面的北站，必须明确输出 `并列优先: 北站,南站`。',
          '**证据边界**：如果全城有 3 座站但今天只收到 2 座站的数据，必须附注 `证据范围: 仅限已观测站，缺失：北站`；如果一条观测都没有，直接返回“无可用观测，无法建议”。',
        ],
      },
      {
        heading: '2. 完整验收：正常、缺失与并列三种场景',
        paragraphs: [
          '用同一个 `suggest_rebalance(observed, all_stations)` 函数验证全部三种边界输入：',
        ],
        code: {
          caption: '补车建议函数的三类边界场景验收',
          code: `def suggest_rebalance(observed, all_stations):
    if not observed:
        return "无可用观测，无法建议", f"全部缺失：{','.join(all_stations)}"
    missing = [s for s in all_stations if s not in observed]
    ranked = sorted(observed.items(), key=lambda kv: (kv[1], kv[0]))
    min_bikes = ranked[0][1]
    winners = [s for s, b in ranked if b == min_bikes]
    label = "并列优先" if len(winners) > 1 else "优先补车"
    scope = "全部已观测" if not missing else f"仅限已观测站，缺失：{','.join(missing)}"
    return f"{label}: {','.join(winners)} ({min_bikes} 辆)", scope

all_stations = ["北站", "广场站", "南站"]
for title, data in [
    ("齐全", {"北站": 1, "广场站": 3, "南站": 5}),
    ("缺北站", {"广场站": 3, "南站": 5}),
    ("并列", {"北站": 1, "广场站": 4, "南站": 1}),
]:
    rec, scope = suggest_rebalance(data, all_stations)
    print(f"[{title}] {rec} | 范围: {scope}")`,
          output: `[齐全] 优先补车: 北站 (1 辆) | 范围: 全部已观测
[缺北站] 优先补车: 广场站 (3 辆) | 范围: 仅限已观测站，缺失：北站
[并列] 并列优先: 北站,南站 (1 辆) | 范围: 全部已观测`,
        },
      },
    ],
    mistakes: [
      {
        title: '只取 ranked[0] 当唯一推荐，掩盖了并列最少的站点',
        wrongCode: 'winner = ranked[0][0]  # 北站和南站都是 1 辆，却只报了北站！',
        rightCode: 'min_bikes = ranked[0][1]\nwinners = [s for s, b in ranked if b == min_bikes]',
        reason: '平局被静默裁决会让业务方误以为另一座站不缺车；发现平局应如实列出全部并列站点。',
      },
    ],
    exercises: [
      {
        id: 'ex-085-1',
        title: '练习 1：从原始早高峰日志直接生成可复核补车结论',
        goal: '对给定 `logs` 先按 `[07:00, 09:00)` 筛选并分组算 `statistics.mean`，找出缺失站点与最小均值站点（含并列判断），打印优先补车行与证据范围行。',
        starterCode: `import statistics

ALL_STATIONS = ["北站", "广场站", "南站"]
logs = [
    {"time": "06:55", "station": "北站", "bikes": 0},
    {"time": "07:30", "station": "广场站", "bikes": 2},
    {"time": "08:15", "station": "广场站", "bikes": 2},
    {"time": "07:40", "station": "南站", "bikes": 2},
    {"time": "08:20", "station": "南站", "bikes": 2},
]
# 筛选早高峰 -> 分站求均值 -> 检查缺失与并列 -> 打印两行结论
`,
        solutionCode: `import statistics

ALL_STATIONS = ["北站", "广场站", "南站"]
logs = [
    {"time": "06:55", "station": "北站", "bikes": 0},
    {"time": "07:30", "station": "广场站", "bikes": 2},
    {"time": "08:15", "station": "广场站", "bikes": 2},
    {"time": "07:40", "station": "南站", "bikes": 2},
    {"time": "08:20", "station": "南站", "bikes": 2},
]
rush = [r for r in logs if "07:00" <= r["time"] < "09:00"]
grouped = {}
for r in rush:
    grouped.setdefault(r["station"], []).append(r["bikes"])
avgs = {s: statistics.mean(vals) for s, vals in grouped.items()}
missing = [s for s in ALL_STATIONS if s not in avgs]
ranked = sorted(avgs.items(), key=lambda kv: (kv[1], kv[0]))
min_b = ranked[0][1]
winners = [s for s, b in ranked if b == min_b]
label = "并列优先" if len(winners) > 1 else "优先补车"
scope = "全部已观测" if not missing else f"仅限已观测站，缺失：{','.join(missing)}"
print(f"{label}: {','.join(winners)} ({min_b:g} 辆)")
print(f"证据范围: {scope}")`,
        expectedOutput: `并列优先: 南站,广场站 (2 辆)
证据范围: 仅限已观测站，缺失：北站`,
      },
    ],
    takeaway: '一条可复核的决策建议必须同时交代规则、依据和证据边界——建议的范围永远不能超过证据的范围。',
  },

  // =========================================================================
  // 第十八章：大模型结构化输出与多轮对话状态（AI 体验馆，Ep 86–90）
  // =========================================================================
  86: {
    episodeId: 86,
    summaryOneLiner:
      '学会将居民的自然语言问话拆解为“意图（intent）+ 槽位参数（slots）”组成的任务单字典，并用白名单集合明确区分已开放与未开放服务。',
    cityConnection:
      '来到第 18 站「AI 体验馆」：城市问询员收到五花八门的口语提问，第一步不是直接瞎回，而是先转成规范的任务单字典，再检查白名单决定放行或礼貌拒绝。',
    objectives: [
      '理解意图（intent：要做什么）与槽位参数（slot：对谁做）在对话系统中的核心分工',
      '掌握用统一键名的 Python 字典表达任务单（如 {"intent": "check_bikes", "station": "北站"}）',
      '使用 ALLOWED_INTENTS 白名单集合在入口层拦截尚未开放的操作（如借车、还车）',
    ],
    syntaxCards: [
      { syntax: '{"intent": "check_bikes", "station": "北站"}', meaning: '标准任务单字典：明确动作意图与目标槽位' },
      { syntax: 'ALLOWED_INTENTS = {"check_bikes"}', meaning: '用集合（set）定义开放服务白名单，O(1) 快速核验' },
      { syntax: 'if task["intent"] in ALLOWED_INTENTS:', meaning: '先验白名单再分派，未列出的意图一律拒执行' },
    ],
    sections: [
      {
        heading: '1. 自然语言 → 任务单字典：拆分“做什么”与“对谁做”',
        paragraphs: [
          '代码无法直接可靠地执行随意变化的口语，但非常擅长处理结构固定的字典。把一句话拆成 **`intent`（意图）** 和 **槽位参数（如 `station`）**，是连接大模型理解力与确定性 Python 程序的桥梁：',
        ],
        table: {
          headers: ['居民原话', '意图（intent）', '槽位（station）', '白名单判定'],
          rows: [
            ['“北站还有车吗？”', '`check_bikes`', '`"北站"`', '✅ 已开放（允许查余车）'],
            ['“帮我从北站借辆车”', '`rent_bike`', '`"北站"`', '⛔ 暂未开放（拦截）'],
            ['“广场站还车怎么弄”', '`return_bike`', '`"广场站"`', '⛔ 暂未开放（拦截）'],
            ['“附近有车吗？”', '`check_bikes`', '`None`', '⏳ 缺槽位（需追问站名）'],
          ],
        },
      },
      {
        heading: '2. 用白名单守住服务边界',
        paragraphs: [
          '为什么推荐“白名单（只放行允许的）”而不是“黑名单（逐个禁止不允许的）”？因为用户的提问千奇百怪，你永远列不完所有禁止项；而白名单天然遵循**默认拒绝（Default Deny）**的安全原则。',
        ],
        code: {
          caption: '用任务单字典与白名单区分已开放查询与未开放动作',
          code: `ALLOWED_INTENTS = {"check_bikes"}

def check_service(task):
    intent = task["intent"]
    station = task["station"]
    if intent in ALLOWED_INTENTS:
        return f"允许执行：查询{station}余车"
    return f"暂未开放：{intent}（站点：{station}）"

tasks = [
    {"intent": "check_bikes", "station": "北站"},
    {"intent": "rent_bike", "station": "北站"},
    {"intent": "return_bike", "station": "广场站"},
]
for t in tasks:
    print(check_service(t))`,
          output: `允许执行：查询北站余车
暂未开放：rent_bike（站点：北站）
暂未开放：return_bike（站点：广场站）`,
        },
      },
    ],
    mistakes: [
      {
        title: '用黑名单排除某一个意图，漏拦了其它未开放意图',
        wrongCode: 'if task["intent"] != "rent_bike":\n    run_query(task)  # return_bike 和 unknown 全被放进去了！',
        rightCode: 'if task["intent"] in ALLOWED_INTENTS:\n    run_query(task)',
        reason: '生产系统必须使用白名单控制开放边界，任何未明确授权的意图一律拦截。',
      },
    ],
    exercises: [
      {
        id: 'ex-086-1',
        title: '练习 1：按白名单和槽位完整性分流 3 张任务单',
        goal: '补全 `route_task(task)`：若 `intent` 不在 `ALLOWED_INTENTS` 返回 `f"拒绝：{task[\'intent\']}"`；若 `station is None` 返回 `"缺参数：请补充站名"`；否则返回 `f"放行：{task[\'intent\']} -> {task[\'station\']}"`。',
        starterCode: `ALLOWED_INTENTS = {"check_bikes"}

def route_task(task):
    # 1. 检查 intent 是否在白名单
    # 2. 检查 station 是否为 None
    # 3. 放行
    pass

samples = [
    {"intent": "check_bikes", "station": "广场站"},
    {"intent": "check_bikes", "station": None},
    {"intent": "rent_bike", "station": "北站"},
]
for s in samples:
    print(route_task(s))`,
        solutionCode: `ALLOWED_INTENTS = {"check_bikes"}

def route_task(task):
    if task["intent"] not in ALLOWED_INTENTS:
        return f"拒绝：{task['intent']}"
    if task["station"] is None:
        return "缺参数：请补充站名"
    return f"放行：{task['intent']} -> {task['station']}"

samples = [
    {"intent": "check_bikes", "station": "广场站"},
    {"intent": "check_bikes", "station": None},
    {"intent": "rent_bike", "station": "北站"},
]
for s in samples:
    print(route_task(s))`,
        expectedOutput: `放行：check_bikes -> 广场站
缺参数：请补充站名
拒绝：rent_bike`,
      },
    ],
    takeaway: '先把自然语言拆成“intent + 槽位”任务单字典，再用白名单集合决定放行或拦截。',
  },

  87: {
    episodeId: 87,
    summaryOneLiner:
      '掌握大模型提示词的输入输出契约与 Few-Shot 示例约束，用离线适配器把不同问法归一化为标准候选单，并保留原句 raw_text 供人工与程序复核。',
    cityConnection:
      '在 AI 体验馆给大模型下达工作说明：光说“请理解用户的话”远远不够，必须给出允许的意图枚举、JSON 输出格式和正反 Few-Shot 对照样例。',
    objectives: [
      '掌握构建大模型 Prompt 契约的三要素：任务边界说明、固定 JSON Schema、Few-Shot 对照样例',
      '理解为什么必须在候选结果旁保留原始用户输入（raw_text）以便复核与排错',
      '明白“样例内答对”不等于“泛化能力强”，必须拿未见过的新问法测试识别盲区',
    ],
    syntaxCards: [
      { syntax: 'EXAMPLES = [(问法, 标准字典), ...]', meaning: 'Few-Shot 少样本对照表，向模型示范输入输出格式与同义映射' },
      { syntax: '{"raw_text": utterance, **candidate}', meaning: '字典解包合并：把模型候选字段与用户原句绑定成可追溯记录' },
    ],
    sections: [
      {
        heading: '1. Prompt 契约与 Few-Shot 示例如何约束模型',
        paragraphs: [
          '调用大语言模型（LLM）做结构化提取时，一份合格的提示词就像给新员工的《岗位 SOP》，必须明确写清三件事：',
        ],
        bullets: [
          '**意图枚举清单**：只允许输出 `check_bikes`、`rent_bike`、`return_bike`、`unknown` 四个值，禁止自由发挥新名字。',
          '**输出格式契约**：必须输出包含 `intent` 和 `station` 两个键的 JSON 对象，未知站名填 `null`（Python 中为 `None`），不要夹杂多余闲聊。',
          '**Few-Shot 对照样例**：放 2–4 组涵盖“正常查询、别名问法、未开放动作、缺站名”的示范对，大幅降低格式跑偏概率。',
        ],
      },
      {
        heading: '2. 保留原句与未见问法测试',
        paragraphs: [
          '为了让课程代码在无外网环境下也能 100% 复现，我们用预录适配器模拟模型返回，并演示如何保留 `raw_text` 与暴露隐晦问法的识别盲区：',
        ],
        code: {
          caption: '组装 Few-Shot 提示词骨架，并用离线模拟适配器验证同义问法与盲区',
          code: `EXAMPLES = [
    ("北站还有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("帮我从南站借一辆", {"intent": "rent_bike", "station": "南站"}),
]

PRE_RECORDED = {
    "北站还有车吗？": {"intent": "check_bikes", "station": "北站"},
    "北边车站现在能借到单车不？": {"intent": "check_bikes", "station": "北站"},
    "西站现在空了吗？": {"intent": "unknown", "station": "西站"},
}

def build_prompt(utterance, examples):
    lines = ["请输出 JSON（键：intent, station）："]
    for q, a in examples:
        lines.append(f"问：{q} -> 答：{a}")
    lines.append(f"问：{utterance} -> 答：")
    return "\\n".join(lines)

def mock_model_adapter(utterance):
    candidate = PRE_RECORDED.get(utterance, {"intent": "unknown", "station": None})
    return {"raw_text": utterance, **candidate}

for text in ["北边车站现在能借到单车不？", "西站现在空了吗？"]:
    rec = mock_model_adapter(text)
    print(f"{rec['intent']} | {rec['station']} | 原句: {rec['raw_text']}")`,
          output: `check_bikes | 北站 | 原句: 北边车站现在能借到单车不？
unknown | 西站 | 原句: 西站现在空了吗？`,
        },
      },
    ],
    mistakes: [
      {
        title: '只拿 Few-Shot 里出现过的原句测模型就以为准确率 100%',
        wrongCode: '# 仅测试 EXAMPLES 中抄来的原句 -> 必然答对，但掩盖了隐晦问法失败！',
        rightCode: '# 专门构造未在 EXAMPLES 中出现过的同义词/口语/隐晦问法（如“空了吗？”）测试',
        reason: '模型背出示例里的原句不代表真正泛化；必须用未见新问法（Hold-out 测试）暴露盲区。',
      },
    ],
    exercises: [
      {
        id: 'ex-087-1',
        title: '练习 1：将预录模型结果与原句合并并筛选出需要人工复核的 unknown 项',
        goal: '编写 `adapt(text)` 返回 `{"raw_text": text, **PRE_RECORDED.get(text, {"intent": "unknown", "station": None})}`，遍历 3 条测试问法打印格式化摘要，最后单独打印所有 `intent == "unknown"` 的原句列表。',
        starterCode: `PRE_RECORDED = {
    "帮我看一眼广场站剩几辆车": {"intent": "check_bikes", "station": "广场站"},
    "北站借我一辆车": {"intent": "rent_bike", "station": "北站"},
}
queries = ["帮我看一眼广场站剩几辆车", "北站借我一辆车", "西站空了吗？"]

# 1. 定义 adapt(text) 并收集 results
# 2. 打印每条的 intent | station
# 3. 打印需人工复核的 unknown 原句列表
`,
        solutionCode: `PRE_RECORDED = {
    "帮我看一眼广场站剩几辆车": {"intent": "check_bikes", "station": "广场站"},
    "北站借我一辆车": {"intent": "rent_bike", "station": "北站"},
}
queries = ["帮我看一眼广场站剩几辆车", "北站借我一辆车", "西站空了吗？"]

def adapt(text):
    candidate = PRE_RECORDED.get(text, {"intent": "unknown", "station": None})
    return {"raw_text": text, **candidate}

results = [adapt(q) for q in queries]
for r in results:
    print(f"{r['intent']} | {r['station']}")
need_review = [r["raw_text"] for r in results if r["intent"] == "unknown"]
print("待复核:", need_review)`,
        expectedOutput: `check_bikes | 广场站
rent_bike | 北站
unknown | None
待复核: ['西站空了吗？']`,
      },
    ],
    takeaway: 'Few-Shot 示例用来定格式、对齐口径；保留 raw_text 原句并拿未见问法测试，才能把识别盲区揪出来。',
  },

  88: {
    episodeId: 88,
    summaryOneLiner:
      '掌握大模型结构化输出的四重质检关卡：正则剥离 Markdown 包裹块、json.loads() 解析、结构与必填字段核验、类型与业务取值严格校验。',
    cityConnection:
      'AI 体验馆里的模型偶尔会输出半截坏 JSON、在外面套上 ```json 代码块，或者把站名填成数字 101 或纯空格——绝不能直接信任模型原始文本，必须过 Python 质检门！',
    objectives: [
      '学会用 re.search() 从带有前后寒暄或 Markdown 代码块的回复中安全提取 JSON 字符串',
      '熟练使用 try/except json.JSONDecodeError 捕获格式损坏的输出并给出明确失败原因',
      '按“类型是 dict → 必填键齐全 → 字段类型正确 → 非空且在业务白名单内”四步严格校验',
    ],
    syntaxCards: [
      { syntax: 're.search(r"\\{.*\\}", text, re.S)', meaning: '用正则跨行提取回复中包裹的 JSON 对象片段' },
      { syntax: 'try: data = json.loads(raw) except json.JSONDecodeError:', meaning: '安全解析 JSON，防止截断文本让程序崩溃' },
      { syntax: 'isinstance(val, str) and val.strip()', meaning: '同时拦截非字符串类型（如 int 101）以及空串/纯空格' },
    ],
    sections: [
      {
        heading: '1. 模型输出四步质检流水线',
        paragraphs: [
          '永远把大模型输出当作**不可信的外部输入**来校验，严格按以下顺序把关，任何一步不通过立即拒收并说明原因：',
        ],
        table: {
          headers: ['关卡', '检查内容', '典型拦住的坏样例'],
          rows: [
            ['第 1 关：提取与解析', '正则剥离多余文本 + `json.loads()`', '截断 JSON `{"intent": "check_bikes"`'],
            ['第 2 关：顶层与必填键', '`isinstance(data, dict)` 且含 `intent`、`station`', '返回了列表 `[]` 或漏了 `station` 键'],
            ['第 3 关：类型检查', '`intent` 为 `str`，`station` 为非空 `str`', '`{"intent": "check_bikes", "station": 101}` 或 `"   "`'],
            ['第 4 关：业务白名单', '`intent in ALLOWED_INTENTS`', '模型编造了不存在的意图 `"buy_bike"`'],
          ],
        },
      },
      {
        heading: '2. 完整质检函数：兼容 Markdown 包裹并精准拒收坏数据',
        paragraphs: [
          '下面的 `validate_reply()` 先用正则剥离模型可能附带的 ` ```json ... ``` ` 外壳，再逐关检验：',
        ],
        code: {
          caption: '正则提取 + JSON 解析 + 字段/类型/白名单四重校验',
          code: `import json
import re

ALLOWED_INTENTS = {"check_bikes"}

def validate_reply(raw_text):
    match = re.search(r"\\{.*\\}", raw_text, re.S)
    candidate = match.group(0) if match else raw_text
    try:
        data = json.loads(candidate)
    except json.JSONDecodeError:
        return False, "JSON 格式损坏"

    if not isinstance(data, dict):
        return False, "结果不是字典"
    if "intent" not in data or "station" not in data:
        return False, "缺少必填字段"
    if not isinstance(data["intent"], str) or data["intent"] not in ALLOWED_INTENTS:
        return False, f"未开放意图: {data['intent']}"
    if not isinstance(data["station"], str) or not data["station"].strip():
        return False, "站名必须是非空文字"
    return True, data

samples = [
    '{"intent": "check_bikes"',
    '{"intent": "check_bikes", "station": 101}',
    '{"intent": "check_bikes", "station": "   "}',
    '好的，结果如下：\\n\`\`\`json\\n{"intent": "check_bikes", "station": "北站"}\\n\`\`\`',
]
for s in samples:
    ok, info = validate_reply(s)
    print(ok, "->", info)`,
          output: `False -> JSON 格式损坏
False -> 站名必须是非空文字
False -> 站名必须是非空文字
True -> {'intent': 'check_bikes', 'station': '北站'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '只检查 station != "" 却漏掉了纯空格 "   "',
        wrongCode: 'if data["station"] != "":  # "   " 会蒙混过关！',
        rightCode: 'if isinstance(data["station"], str) and data["station"].strip():',
        reason: '必须先确认类型是 str（避免数字调用 .strip() 报 AttributeError），再调用 .strip() 剔除纯空白。',
      },
    ],
    exercises: [
      {
        id: 'ex-088-1',
        title: '练习 1：实现严格校验器并过滤 4 条模拟模型回复',
        goal: '补全 `validate_task(raw_text)`（支持 `json.loads`，校验 dict、必填键 `intent`/`station`、`intent in {"check_bikes"}`、`station` 为非空字符串），对 4 条样例逐行打印 `ok -> info`。',
        starterCode: `import json

ALLOWED_INTENTS = {"check_bikes"}

def validate_task(raw_text):
    # 依次做 JSON 解析、dict/必填键校验、意图白名单校验、非空站名校验
    pass

samples = [
    '{"intent": "check_bikes"',
    '{"intent": "rent_bike", "station": "北站"}',
    '{"intent": "check_bikes", "station": "  "}',
    '{"intent": "check_bikes", "station": "广场站"}',
]
for s in samples:
    ok, info = validate_task(s)
    print(f"{ok} -> {info}")`,
        solutionCode: `import json

ALLOWED_INTENTS = {"check_bikes"}

def validate_task(raw_text):
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError:
        return False, "JSON 格式损坏"
    if not isinstance(data, dict) or "intent" not in data or "station" not in data:
        return False, "缺少必填字段"
    if not isinstance(data["intent"], str) or data["intent"] not in ALLOWED_INTENTS:
        return False, f"未开放意图: {data['intent']}"
    if not isinstance(data["station"], str) or not data["station"].strip():
        return False, "站名必须是非空文字"
    return True, data

samples = [
    '{"intent": "check_bikes"',
    '{"intent": "rent_bike", "station": "北站"}',
    '{"intent": "check_bikes", "station": "  "}',
    '{"intent": "check_bikes", "station": "广场站"}',
]
for s in samples:
    ok, info = validate_task(s)
    print(f"{ok} -> {info}")`,
        expectedOutput: `False -> JSON 格式损坏
False -> 未开放意图: rent_bike
False -> 站名必须是非空文字
True -> {'intent': 'check_bikes', 'station': '广场站'}`,
      },
    ],
    takeaway: '模型输出永远先过四道质检门：剥壳解析 JSON → 查结构与必填键 → 查类型与非空 → 查业务白名单。',
  },

  89: {
    episodeId: 89,
    summaryOneLiner:
      '掌握多轮对话状态字典（state）的跨轮维护：保留已确认槽位、把缺失槽位标为 None 并定向追问，只有全部必填项补齐后才触发下游执行。',
    cityConnection:
      '居民在 AI 体验馆第一句只问“附近有车吗？”，第二句才补了一句“北站”——如果每轮都失忆重来，问询员根本不知道“北站”是要干嘛！靠 state 字典接住上下文。',
    objectives: [
      '理解多轮对话需要显式维护 state 字典（如 {"intent": None, "station": None}）传递上下文',
      '掌握“仅更新新确认字段、绝不覆盖已有有效字段”的合并规则与 state.copy() 不可变习惯',
      '能够处理用户连续两轮都给模糊回答时继续温和追问并给出可选范围',
    ],
    syntaxCards: [
      { syntax: 'state = {"intent": None, "station": None}', meaning: '初始化对话槽位状态，None 表示该信息尚未收集到' },
      { syntax: 'next_state = state.copy()', meaning: '浅拷贝后再修改，避免意外污染调用方保留的历史快照' },
      { syntax: 'if state["station"] is None: return "你想查哪一站？", state', meaning: '槽位未齐绝不盲目执行，精准追问缺失项' },
    ],
    sections: [
      {
        heading: '1. 两轮补全的状态流转表',
        paragraphs: [
          '多轮槽位填充（Slot Filling）的本质是一张不断被填满的表单：每一轮只把新识别到的非空信息写进 `state`，已填好的字段原地保留：',
        ],
        table: {
          headers: ['轮次', '用户输入', '识别到的新槽位', '合并后的 `state`', '系统回复'],
          rows: [
            ['初始', '—', '—', '`{"intent": None, "station": None}`', '等待提问'],
            ['第 1 轮', '“附近有车吗？”', '`intent="check_bikes"`', '`{"intent": "check_bikes", "station": None}`', '“你想查哪一站？”'],
            ['第 2 轮', '“就这附近啊”', '无有效站名', '`{"intent": "check_bikes", "station": None}`', '继续追问并列出支持站点'],
            ['第 3 轮', '“北站”', '`station="北站"`', '`{"intent": "check_bikes", "station": "北站"}`', '“准备查询：北站”'],
          ],
        },
      },
      {
        heading: '2. 多轮追问与槽位合并实现',
        paragraphs: [
          '注意当第二轮用户只回复 `"北站"` 时，这句话里没有 `"车"` 字，所以新轮识别不出 `intent`；正是因为 `state["intent"]` 在第一轮已经被保留下来，合并后才凑齐了完整任务单：',
        ],
        code: {
          caption: '维护对话 state 完成多轮追问与缺失槽位补全',
          code: `KNOWN_STATIONS = ["北站", "广场站", "南站"]

def find_station(text):
    for s in KNOWN_STATIONS:
        if s in text:
            return s
    return None

def handle_turn(text, state):
    next_state = state.copy()
    if next_state["intent"] is None and "车" in text:
        next_state["intent"] = "check_bikes"
    station = find_station(text)
    if station is not None:
        next_state["station"] = station

    if next_state["intent"] == "check_bikes" and next_state["station"] is None:
        return "你想查哪一站？目前支持北站、广场站、南站。", next_state
    return f"准备查询：{next_state['station']}", next_state

state = {"intent": None, "station": None}
for i, msg in enumerate(["附近有车吗？", "就这附近啊", "北站"], 1):
    reply, state = handle_turn(msg, state)
    print(f"第{i}轮: {reply} | state={state}")`,
          output: `第1轮: 你想查哪一站？目前支持北站、广场站、南站。 | state={'intent': 'check_bikes', 'station': None}
第2轮: 你想查哪一站？目前支持北站、广场站、南站。 | state={'intent': 'check_bikes', 'station': None}
第3轮: 准备查询：北站 | state={'intent': 'check_bikes', 'station': '北站'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '第二轮直接用新识别的 intent=None 覆盖了第一轮已确认的 intent',
        wrongCode: 'state["intent"] = parsed["intent"]  # 第二轮只说“北站”，parsed["intent"] 是 None，把第一轮意图冲没了！',
        rightCode: 'if parsed["intent"] is not None:\n    state["intent"] = parsed["intent"]',
        reason: '合并多轮状态时，只有新值有效（非 None / 非 unknown）才覆盖旧槽位，绝不能用空值抹掉已确认信息。',
      },
    ],
    exercises: [
      {
        id: 'ex-089-1',
        title: '练习 1：实现两轮对话状态合并并输出最终完整任务单',
        goal: '补全 `handle_turn(text, state)`，依次处理 `["还有车吗？", "广场站"]`，每轮打印回复，最后打印合并后的 `state` 字典。',
        starterCode: `KNOWN_STATIONS = ["北站", "广场站", "南站"]

def handle_turn(text, state):
    next_state = state.copy()
    # 1. 若 next_state["intent"] is None 且 "车" in text，设为 "check_bikes"
    # 2. 在 KNOWN_STATIONS 中查找站名并更新 next_state["station"]
    # 3. 若 station 为 None 返回 ("你想查哪一站？", next_state)，否则返回 (f"生成查询单：{next_state['station']}", next_state)
    pass

state = {"intent": None, "station": None}
for msg in ["还有车吗？", "广场站"]:
    reply, state = handle_turn(msg, state)
    print(reply)
print(state)`,
        solutionCode: `KNOWN_STATIONS = ["北站", "广场站", "南站"]

def handle_turn(text, state):
    next_state = state.copy()
    if next_state["intent"] is None and "车" in text:
        next_state["intent"] = "check_bikes"
    for s in KNOWN_STATIONS:
        if s in text:
            next_state["station"] = s
            break
    if next_state["station"] is None:
        return "你想查哪一站？", next_state
    return f"生成查询单：{next_state['station']}", next_state

state = {"intent": None, "station": None}
for msg in ["还有车吗？", "广场站"]:
    reply, state = handle_turn(msg, state)
    print(reply)
print(state)`,
        expectedOutput: `你想查哪一站？
生成查询单：广场站
{'intent': 'check_bikes', 'station': '广场站'}`,
      },
    ],
    takeaway: '多轮对话靠 state 字典留存已确认槽位，缺失项标 None 定向追问，绝不拿新一轮的空值冲掉旧状态。',
  },

  90: {
    episodeId: 90,
    summaryOneLiner:
      '综合实战：构建人工预先标注的评测集（Golden Eval Set），分别统计总体完全一致率、错意图数与漏/错槽位数，用可复现的错例清单指导系统迭代。',
    cityConnection:
      '第十八章章末实战「AI 体验馆质检大考」：前 5 句顺手演示全对（5/5）并不代表万无一失——跑完 10 条涵盖别名、还车和隐晦问法的评测集，真正的 3 条短板立刻原形毕露。',
    objectives: [
      '理解为什么评估 AI/规则系统必须先由人工写好参考答案（Golden Labels），再批量跑脚本打分',
      '学会拆解错误归因：区分“意图判错（wrong_intent）”与“槽位漏提/错提（wrong_station）”',
      '牢记评估边界：任何分数只代表测过的那批样例，严禁用挑选过的 5 条演示成绩冒充全量表现',
    ],
    syntaxCards: [
      { syntax: 'EVAL_SET = [(问法, {"intent": ..., "station": ...}), ...]', meaning: '人工标注的黄金评测集，每条包含输入与标准参考答案' },
      { syntax: 'if pred == gold: correct += 1', meaning: '严格完全匹配：意图与槽位全部一致才计为答对' },
    ],
    sections: [
      {
        heading: '1. 为什么不能只看一个总分，而要拆分错因？',
        paragraphs: [
          '如果评估报告只写“准确率 70%”，工程师根本不知道该改提示词里的意图定义，还是该补站点别名词典。把错例拆成**错意图**和**漏/错站名**两类，并逐条打印 `预期 vs 预测`，优化方向瞬间一目了然：',
        ],
        table: {
          headers: ['指标维度', '含义', '对应改进动作'],
          rows: [
            ['完全一致率（Exact Match）', '`pred == gold` 的占比', '衡量整条任务单能否直接交付下游'],
            ['错意图数（`wrong_intent`）', '`pred["intent"] != gold["intent"]`', '补充反例 Few-Shot 或修正意图分类规则（如“骑走”“还车”）'],
            ['漏/错槽位数（`wrong_station`）', '`pred["station"] != gold["station"]`', '扩充站点别名映射表（如 `"北边车站" -> "北站"`）'],
          ],
        },
      },
      {
        heading: '2. 10 条人工标注评测集跑分与错例定位',
        paragraphs: [
          '运行下面脚本可以看到：前 5 条全对（`5/5`），但完整 10 条只拿了 `7/10`，精准定位出 2 条错意图和 1 条漏站名：',
        ],
        code: {
          caption: '对问询员运行 10 条黄金评测集并拆解错因',
          code: `def mock_clerk(text):
    if "借" in text and "吗" not in text:
        intent = "rent_bike"
    elif "车" in text or "空" in text:
        intent = "check_bikes"
    else:
        intent = "unknown"
    station = next((s for s in ["北站", "广场站", "南站"] if s in text), None)
    return {"intent": intent, "station": station}

EVAL_SET = [
    ("北站还有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("广场站现在剩几辆车？", {"intent": "check_bikes", "station": "广场站"}),
    ("南站有空车不？", {"intent": "check_bikes", "station": "南站"}),
    ("附近有车吗？", {"intent": "check_bikes", "station": None}),
    ("帮我从北站借辆车", {"intent": "rent_bike", "station": "北站"}),
    ("广场站还车怎么弄", {"intent": "return_bike", "station": "广场站"}),
    ("北边车站现在有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("南站空了吗？", {"intent": "check_bikes", "station": "南站"}),
    ("我想去广场站骑走一辆", {"intent": "rent_bike", "station": "广场站"}),
    ("还有车吗？", {"intent": "check_bikes", "station": None}),
]

correct = wrong_intent = wrong_station = 0
for text, gold in EVAL_SET:
    pred = mock_clerk(text)
    if pred == gold:
        correct += 1
    else:
        if pred["intent"] != gold["intent"]:
            wrong_intent += 1
        if pred["station"] != gold["station"]:
            wrong_station += 1
        print(f"错例 | {text} | 预期={gold['intent']}/{gold['station']} | 预测={pred['intent']}/{pred['station']}")

print(f"评估成绩: {correct}/{len(EVAL_SET)} (错意图 {wrong_intent}, 漏/错站名 {wrong_station})")`,
          output: `错例 | 广场站还车怎么弄 | 预期=return_bike/广场站 | 预测=check_bikes/广场站
错例 | 北边车站现在有车吗？ | 预期=check_bikes/北站 | 预测=check_bikes/None
错例 | 我想去广场站骑走一辆 | 预期=rent_bike/广场站 | 预测=unknown/广场站
评估成绩: 7/10 (错意图 2, 漏/错站名 1)`,
        },
      },
    ],
    mistakes: [
      {
        title: '只挑几条顺手的样例演示就宣称系统“准确率 100%”',
        wrongCode: '# 只测前 5 条 -> 5/5 (100%)，直接上线后遇到“还车”“北边车站”全部翻车！',
        rightCode: '# 评测集必须覆盖正常、别名、缺槽位、未开放意图与隐晦口语，并固定回归运行',
        reason: '离线评测集是迭代升级的标尺；每次修改规则或提示词后重跑同一批评测集，才能量化进步且防止回退。',
      },
    ],
    exercises: [
      {
        id: 'ex-090-1',
        title: '练习 1：修复 3 条错例并在 10 条评测集上冲刺 10/10',
        goal: '改进 `improved_clerk(text)`：补充 `"还车" -> "return_bike"`、`"骑走" -> "rent_bike"` 以及别名 `"北边车站" -> "北站"`，运行 10 条 `EVAL_SET` 评测并打印最终成绩行。',
        starterCode: `ALIASES = {"北站": "北站", "北边车站": "北站", "广场站": "广场站", "南站": "南站"}

def improved_clerk(text):
    # 补充还车、借车/骑走、查车意图判断，以及 ALIASES 站名匹配
    pass

EVAL_SET = [
    ("北站还有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("广场站现在剩几辆车？", {"intent": "check_bikes", "station": "广场站"}),
    ("南站有空车不？", {"intent": "check_bikes", "station": "南站"}),
    ("附近有车吗？", {"intent": "check_bikes", "station": None}),
    ("帮我从北站借辆车", {"intent": "rent_bike", "station": "北站"}),
    ("广场站还车怎么弄", {"intent": "return_bike", "station": "广场站"}),
    ("北边车站现在有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("南站空了吗？", {"intent": "check_bikes", "station": "南站"}),
    ("我想去广场站骑走一辆", {"intent": "rent_bike", "station": "广场站"}),
    ("还有车吗？", {"intent": "check_bikes", "station": None}),
]

correct = sum(1 for text, gold in EVAL_SET if improved_clerk(text) == gold)
print(f"评估成绩: {correct}/{len(EVAL_SET)}")`,
        solutionCode: `ALIASES = {"北站": "北站", "北边车站": "北站", "广场站": "广场站", "南站": "南站"}

def improved_clerk(text):
    if "还车" in text:
        intent = "return_bike"
    elif ("借" in text and "吗" not in text and "不" not in text) or "骑走" in text:
        intent = "rent_bike"
    elif "车" in text or "空" in text:
        intent = "check_bikes"
    else:
        intent = "unknown"

    station = None
    for alias, canonical in ALIASES.items():
        if alias in text:
            station = canonical
            break
    return {"intent": intent, "station": station}

EVAL_SET = [
    ("北站还有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("广场站现在剩几辆车？", {"intent": "check_bikes", "station": "广场站"}),
    ("南站有空车不？", {"intent": "check_bikes", "station": "南站"}),
    ("附近有车吗？", {"intent": "check_bikes", "station": None}),
    ("帮我从北站借辆车", {"intent": "rent_bike", "station": "北站"}),
    ("广场站还车怎么弄", {"intent": "return_bike", "station": "广场站"}),
    ("北边车站现在有车吗？", {"intent": "check_bikes", "station": "北站"}),
    ("南站空了吗？", {"intent": "check_bikes", "station": "南站"}),
    ("我想去广场站骑走一辆", {"intent": "rent_bike", "station": "广场站"}),
    ("还有车吗？", {"intent": "check_bikes", "station": None}),
]

correct = sum(1 for text, gold in EVAL_SET if improved_clerk(text) == gold)
print(f"评估成绩: {correct}/{len(EVAL_SET)}")`,
        expectedOutput: `评估成绩: 10/10`,
      },
    ],
    takeaway: '绝不凭顺手演示下结论：用人工标注评测集跑分，把错意图与漏/错槽位拆开统计，逐条错例闭环迭代。',
  },

  // =========================================================================
  // 第十九章：AI Agent 工具调用、核验与有界循环（科技大厦，Ep 91–95）
  // =========================================================================
  91: {
    episodeId: 91,
    summaryOneLiner:
      '理解 Python 一等函数（First-Class Function）与 Agent 工具注册表（TOOLS = {"name": fn}），写清工具用途、参数与返回单位，按真实意图而非单个关键词选对工具。',
    cityConnection:
      '来到毕业站第 19 站「科技大厦」：当市民问“面包店旁的广场站还有车吗？”，靠关键词看到“面包店”就去查菠萝包会闹出大笑话——必须靠清晰的 Agent 工具注册表按意图分派。',
    objectives: [
      '掌握把函数对象直接存进字典（TOOLS = {"check_bikes": get_bike_status}）的注册表模式',
      '学会为每个工具声明三项元数据：用途描述（desc）、必填参数名（param）与返回单位（unit）',
      '区分“按关键词盲目路由”与“按结构化意图选择工具”，避免被顺带提到的地名带偏',
    ],
    syntaxCards: [
      { syntax: 'TOOLS = {"check_bikes": get_bike_status}', meaning: '函数是一等公民：不加括号时可将函数本身作为字典的值存储' },
      { syntax: 'TOOLS[intent](arg)', meaning: '通过注册表按名称动态查表并调用对应工具函数' },
      { syntax: '{"func": fn, "param": "station", "desc": "..."}', meaning: '带元数据的工具契约条目，供大模型理解与程序校验' },
    ],
    sections: [
      {
        heading: '1. 工具注册表（Tool Registry）：为什么比长串 if-elif 更优雅？',
        paragraphs: [
          '在 Python 中，函数可以像整数、字符串一样放进字典里，这正是构建 **AI Agent 工具注册表**的核心机制。每新增一个只读工具，只需往 `TOOLS` 字典里注册一条声明（函数对象 + 参数名 + 用途描述），调度代码无需大改。',
        ],
        table: {
          headers: ['注册名', '对应函数', '必填参数', '返回单位与用途'],
          rows: [
            ['`find_station`', '`find_station(landmark)`', '`landmark`', '按地标找最近车站（返回站名）'],
            ['`check_bikes`', '`get_bike_status(station)`', '`station`', '查指定车站可借单车数（单位：`辆`）'],
            ['`check_bakery`', '`get_bakery_stock(item)`', '`item`', '查面包店指定品名库存（单位：`个`）'],
          ],
        },
      },
      {
        heading: '2. 按意图分派 vs 按关键词盲路由',
        paragraphs: [
          '句子“面包店旁的广场站还有车吗？”里虽然出现了“面包店”，但顾客的真实意图是 `check_bikes`（查广场站的车），而不是 `check_bakery`（查菠萝包）。按结构化意图查 `TOOLS` 表，就能把 `4 辆` 车和 `4 个` 菠萝包分得清清楚楚：',
        ],
        code: {
          caption: '构建带元数据的只读工具注册表并按意图调用',
          code: `def find_station(landmark):
    return {"tool": "find_station", "target": landmark, "station": "广场站"}

def get_bike_status(station):
    return {"tool": "get_bike_status", "target": station, "value": 4, "unit": "辆"}

def get_bakery_stock(item):
    return {"tool": "get_bakery_stock", "target": item, "value": 4, "unit": "个"}

TOOLS = {
    "find_station": {"func": find_station, "param": "landmark", "desc": "按地标找最近车站"},
    "check_bikes": {"func": get_bike_status, "param": "station", "desc": "按站名查可借单车数"},
    "check_bakery": {"func": get_bakery_stock, "param": "item", "desc": "按品名查面包库存"},
}

def call_by_intent(intent, arg):
    entry = TOOLS[intent]
    return entry["func"](arg)

print("问车:", call_by_intent("check_bikes", "广场站"))
print("问包:", call_by_intent("check_bakery", "菠萝包"))`,
          output: `问车: {'tool': 'get_bike_status', 'target': '广场站', 'value': 4, 'unit': '辆'}
问包: {'tool': 'get_bakery_stock', 'target': '菠萝包', 'value': 4, 'unit': '个'}`,
        },
      },
    ],
    mistakes: [
      {
        title: '注册函数时多写了括号，导致建表瞬间就把函数执行掉了',
        wrongCode: 'TOOLS = {"check_bikes": get_bike_status()}  # TypeError 缺参数，且存的是返回值而非函数！',
        rightCode: 'TOOLS = {"check_bikes": get_bike_status}    # 不带括号，存的是函数对象本身',
        reason: '加括号代表“立刻调用函数”，不加括号才是把函数引用注册进字典，等分派时再调用。',
      },
    ],
    exercises: [
      {
        id: 'ex-091-1',
        title: '练习 1：注册三个只读工具并按任务单意图精准调用',
        goal: '补全 `TOOLS` 字典将 `"find_station"`、`"check_bikes"`、`"check_bakery"` 映射到对应函数，编写 `run_tool(intent, arg)` 查表调用并打印两次调用结果（查“面包店”附近站点、查“菠萝包”库存）。',
        starterCode: `def find_station(landmark):
    return f"{landmark} -> 广场站"

def get_bike_status(station):
    return f"{station}: 4 辆"

def get_bakery_stock(item):
    return f"{item}: 4 个"

# 1. 定义 TOOLS 字典映射
# 2. 定义 run_tool(intent, arg)
# 3. 依次打印 run_tool("find_station", "面包店") 与 run_tool("check_bakery", "菠萝包")
`,
        solutionCode: `def find_station(landmark):
    return f"{landmark} -> 广场站"

def get_bike_status(station):
    return f"{station}: 4 辆"

def get_bakery_stock(item):
    return f"{item}: 4 个"

TOOLS = {
    "find_station": find_station,
    "check_bikes": get_bike_status,
    "check_bakery": get_bakery_stock,
}

def run_tool(intent, arg):
    return TOOLS[intent](arg)

print(run_tool("find_station", "面包店"))
print(run_tool("check_bakery", "菠萝包"))`,
        expectedOutput: `面包店 -> 广场站
菠萝包: 4 个`,
      },
    ],
    takeaway: '注册工具用函数映射字典，写清用途、参数和返回单位；按意图而不是顺带地名选工具，注册函数时千万别加括号。',
  },

  92: {
    episodeId: 92,
    summaryOneLiner:
      '将“模型提议候选动作”与“Python 受控执行”彻底解耦：通过只读白名单集合（set）拦截写操作、校验必填参数，并为每次放行或拦截写入可追溯审计日志（audit_log）。',
    cityConnection:
      '科技大厦的市民对机器人说“帮我预订一辆车”——大模型只能提交候选动作 {"tool": "reserve_bike"}，但真正握着钥匙的是 Python 调度器：不在只读白名单里，直接拦截并留档！',
    objectives: [
      '建立 Agent 核心安全观：模型只有“提议权（Proposal）”，没有直接执行外部副作用的权力',
      '使用只读白名单集合（ALLOWED_READONLY_TOOLS: set）与参数校验闸门过滤候选动作',
      '为每一次允许执行或拒绝拦截的请求追加审计日志（audit_log），确保全过程可回溯',
    ],
    syntaxCards: [
      { syntax: 'READONLY_ALLOWLIST = {"get_bike_status", "get_bakery_stock"}', meaning: '只读白名单集合：显式枚举允许自动执行的无副作用工具' },
      { syntax: 'if tool_name not in READONLY_ALLOWLIST:', meaning: '拦截任何未授权或带写入副作用的工具（如 reserve_bike）' },
      { syntax: 'audit_log.append({"tool": tool_name, "executed": False, "reason": ...})', meaning: '无论执行还是拦截，都留下结构化审计流水' },
    ],
    sections: [
      {
        heading: '1. 受控分派（Controlled Dispatch）三道防线',
        paragraphs: [
          '一个安全的 AI Agent 绝不会把模型吐出来的工具名直接丢给 `eval()` 或不加检查就调用。候选动作字典（例如 `{"tool": "get_bike_status", "args": {"station": "广场站"}}`）必须依次闯过三道防线：',
        ],
        bullets: [
          '**防线 1（只读白名单集合）**：检查 `tool_name` 是否为字符串且在 `READONLY_ALLOWLIST` 集合中；像 `reserve_bike`、`delete_trip` 这类会改库存或删数据的操作立刻拦截。',
          '**防线 2（参数结构与非空校验）**：确认 `args` 是字典，且工具声明的必填参数存在并为非空字符串。',
          '**防线 3（审计留痕）**：每次调用不管成功还是被拦，都把工具名、`executed` 布尔值与原因写入 `audit_log`。',
        ],
      },
      {
        heading: '2. 实战：放行只读查询、拦截越权预订与缺参请求',
        paragraphs: [
          '运行下面调度器，验证合法查询被执行、越权 `reserve_bike` 被拦截且库存不变、缺参请求在调用前被拦下：',
        ],
        code: {
          caption: '只读白名单集合 + 参数校验 + 审计日志受控分派器',
          code: `def get_bike_status(station):
    return {"source": "站况服务", "station": station, "bikes": 4, "updated_at": "08:10"}

TOOLS = {"get_bike_status": {"func": get_bike_status, "required": "station"}}
READONLY_ALLOWLIST = {"get_bike_status"}

def dispatch(action, audit_log):
    tool_name = action.get("tool")
    args = action.get("args")
    if not isinstance(tool_name, str) or tool_name not in READONLY_ALLOWLIST:
        audit_log.append({"tool": tool_name, "executed": False, "reason": "不在只读白名单"})
        return {"ok": False, "error": "只支持查询，不执行预订或修改"}
    if not isinstance(args, dict):
        audit_log.append({"tool": tool_name, "executed": False, "reason": "参数非字典"})
        return {"ok": False, "error": "参数格式错误"}

    req = TOOLS[tool_name]["required"]
    val = args.get(req)
    if not isinstance(val, str) or not val.strip():
        audit_log.append({"tool": tool_name, "executed": False, "reason": f"缺少有效参数 {req}"})
        return {"ok": False, "error": f"缺少有效参数 {req}"}

    data = TOOLS[tool_name]["func"](val)
    audit_log.append({"tool": tool_name, "executed": True, "args": dict(args)})
    return {"ok": True, "data": data}

log = []
for act in [
    {"tool": "get_bike_status", "args": {"station": "广场站"}},
    {"tool": "reserve_bike", "args": {"station": "广场站"}},
    {"tool": "get_bike_status", "args": {}},
]:
    res = dispatch(act, log)
    print(res["ok"], "->", res.get("data", res.get("error")))
print("审计条数:", len(log), "执行次数:", sum(1 for x in log if x["executed"]))`,
          output: `True -> {'source': '站况服务', 'station': '广场站', 'bikes': 4, 'updated_at': '08:10'}
False -> 只支持查询，不执行预订或修改
False -> 缺少有效参数 station
审计条数: 3 执行次数: 1`,
        },
      },
    ],
    mistakes: [
      {
        title: '把候选动作直接交给 eval() 或 globals()[tool_name]() 执行',
        wrongCode: 'globals()[action["tool"]](**action["args"])  # 极度危险！模型可能调用任意函数甚至删文件',
        rightCode: 'if tool_name in READONLY_ALLOWLIST:\n    TOOLS[tool_name]["func"](val)',
        reason: '绝对不能把模型输出直接当代码执行；必须通过显式注册表 + 白名单集合 + 参数校验三重门控。',
      },
    ],
    exercises: [
      {
        id: 'ex-092-1',
        title: '练习 1：拦截越权写操作并核对库存未被篡改',
        goal: '补全 `dispatch_readonly(action, audit_log)`：仅允许 `tool` 在 `ALLOWLIST = {"get_bike_status"}` 且 `args.get("station")` 非空时执行，否则记录 `executed=False` 并返回 `{"ok": False, "error": "blocked"}`。依次测试合法查询与 `reserve_bike`，打印两次结果及 `audit_log` 长度。',
        starterCode: `bikes_left = {"广场站": 4}
ALLOWLIST = {"get_bike_status"}

def get_bike_status(station):
    return {"station": station, "bikes": bikes_left[station]}

def dispatch_readonly(action, audit_log):
    # 校验白名单与 station 非空，执行或拦截并写入 audit_log
    pass

log = []
print(dispatch_readonly({"tool": "get_bike_status", "args": {"station": "广场站"}}, log))
print(dispatch_readonly({"tool": "reserve_bike", "args": {"station": "广场站"}}, log))
print("审计数:", len(log), "广场站剩余:", bikes_left["广场站"])`,
        solutionCode: `bikes_left = {"广场站": 4}
ALLOWLIST = {"get_bike_status"}

def get_bike_status(station):
    return {"station": station, "bikes": bikes_left[station]}

def dispatch_readonly(action, audit_log):
    tool = action.get("tool")
    args = action.get("args") or {}
    if not isinstance(tool, str) or tool not in ALLOWLIST:
        audit_log.append({"tool": tool, "executed": False})
        return {"ok": False, "error": "blocked"}
    station = args.get("station")
    if not isinstance(station, str) or not station.strip():
        audit_log.append({"tool": tool, "executed": False})
        return {"ok": False, "error": "blocked"}
    audit_log.append({"tool": tool, "executed": True})
    return {"ok": True, "data": get_bike_status(station)}

log = []
print(dispatch_readonly({"tool": "get_bike_status", "args": {"station": "广场站"}}, log))
print(dispatch_readonly({"tool": "reserve_bike", "args": {"station": "广场站"}}, log))
print("审计数:", len(log), "广场站剩余:", bikes_left["广场站"])`,
        expectedOutput: `{'ok': True, 'data': {'station': '广场站', 'bikes': 4}}
{'ok': False, 'error': 'blocked'}
审计数: 2 广场站剩余: 4`,
      },
    ],
    takeaway: '把“提议做什么”和“实际去执行”彻底分开：白名单集合挡住写操作，参数闸门挡住脏输入，审计日志留住每一步证据。',
  },

  93: {
    episodeId: 93,
    summaryOneLiner:
      '掌握 Agent 工具返回值核验机制：逐字段比对模型草稿与工具回信（含严格类型检查），一旦发生冲突立即丢弃草稿并按带来源与时间戳的模板重写答案。',
    cityConnection:
      '科技大厦的站况服务回信明确写着“广场站 08:10 有 4 辆”，可模型草稿却出现幻觉写成了“5 辆”——绝不能把幻觉播报给市民，用核验器当场抓包并按真实证据重写！',
    objectives: [
      '理解大模型在复述工具结果时仍可能产生“数字幻觉”（把 4 写成 5、把 0 写成 1）',
      '学会对关键事实字段做严格的值与类型核验（防 True == 1 或 "4" 与 4 混淆）',
      '掌握冲突回退模板：强制在最终回答中附带数据来源（source）与更新时间（updated_at）实现字段溯源',
    ],
    syntaxCards: [
      { syntax: 'type(a) is not type(b) or a != b', meaning: '严格类型+值比对（防止 Python 中 True == 1 漏判）' },
      { syntax: 'f"据{r[\'source\']} {r[\'updated_at\']} 的记录，{r[\'station\']}有 {r[\'bikes\']} 辆可借。"', meaning: '带来源与时间戳的冲突回退模板，保证每个事实可溯源' },
    ],
    sections: [
      {
        heading: '1. 为什么模型复述工具结果也会出错？',
        paragraphs: [
          '当工具已经返回了权威 JSON（`tool_reply`），为什么还要核验模型生成的自然语言草稿（`model_draft`）？因为生成式模型本质上是按概率吐词，随时可能出现把 `4` 写成 `5`、把空站 `0` 辆脑补成 `1` 辆的幻觉。',
        ],
        table: {
          headers: ['冲突类型', '模型草稿（`draft`）', '工具权威回信（`tool_reply`）', '核验器动作'],
          rows: [
            ['数字幻觉', '`bikes: 5`', '`bikes: 4`', '拦截草稿，按工具回信重写为 `4 辆`'],
            ['空站美化', '`bikes: 1`', '`bikes: 0`', '拦截草稿，如实播报 `0 辆`'],
            ['类型混用', '`bikes: True` 或 `"4"`', '`bikes: 1` 或 `4`', '`type(a) is not type(b)` 严格拦下'],
            ['完全一致', '`station="广场站", bikes=4`', '`station="广场站", bikes=4`', '核验通过，放行草稿'],
          ],
        },
      },
      {
        heading: '2. 字段核验与溯源回退模板实现',
        paragraphs: [
          '核验原则非常简单明确：**拿草稿提取出的关键字段与 `tool_reply` 逐项比对类型与值；只要有一项不一致，直接作废草稿，用确定性的 Python 模板基于 `tool_reply` 重写播报，并附上来源与时间。**',
        ],
        code: {
          caption: '逐字段核验草稿与工具回信，发现冲突后按溯源模板重写',
          code: `def verify_and_render(draft, tool_reply):
    conflicts = [
        f for f in ("station", "bikes")
        if type(draft.get(f)) is not type(tool_reply.get(f))
        or draft.get(f) != tool_reply.get(f)
    ]
    if conflicts:
        note = f"检测到字段冲突: {conflicts}，已按工具回信重写"
        final_text = (
            f"据{tool_reply['source']} {tool_reply['updated_at']} 的记录，"
            f"{tool_reply['station']}有 {tool_reply['bikes']} 辆可借。"
        )
        return False, note, final_text
    return True, "核验通过", draft["text"]

reply_4 = {"source": "站况服务", "station": "广场站", "bikes": 4, "updated_at": "08:10"}
bad_draft = {"station": "广场站", "bikes": 5, "text": "广场站现在有 5 辆车。"}

ok, note, answer = verify_and_render(bad_draft, reply_4)
print(note)
print("最终播报:", answer)`,
          output: `检测到字段冲突: ['bikes']，已按工具回信重写
最终播报: 据站况服务 08:10 的记录，广场站有 4 辆可借。`,
        },
      },
    ],
    mistakes: [
      {
        title: '只用 != 比较而不检查类型，导致 True == 1 被误判为一致',
        wrongCode: 'if draft["bikes"] != tool_reply["bikes"]:  # 若 draft["bikes"] 是 True 而回信是 1，True != 1 为 False！',
        rightCode: 'if type(draft.get(f)) is not type(tool_reply.get(f)) or draft.get(f) != tool_reply.get(f):',
        reason: '在 Python 中 bool 是 int 的子类（True == 1、False == 0）；严谨的数据核验必须同时校验类型与值。',
      },
    ],
    exercises: [
      {
        id: 'ex-093-1',
        title: '练习 1：拦截把“空站 0 辆”错写成“1 辆”的模型幻觉',
        goal: '补全 `verify_and_render(draft, tool_reply)`，核验 `station` 和 `bikes` 字段；分别对“正确草稿”与“幻觉草稿（把 0 写成 1）”调用并打印 `(ok, final_text)`。',
        starterCode: `def verify_and_render(draft, tool_reply):
    # 校验 station 和 bikes 的类型与值；冲突时用带 source 和 updated_at 的模板重写
    pass

tool_reply = {"source": "站况服务", "station": "广场站", "bikes": 0, "updated_at": "08:10"}
good_draft = {"station": "广场站", "bikes": 0, "text": "据站况服务 08:10 的记录，广场站有 0 辆可借。"}
bad_draft = {"station": "广场站", "bikes": 1, "text": "广场站还有 1 辆车。"}

print(verify_and_render(good_draft, tool_reply))
print(verify_and_render(bad_draft, tool_reply))`,
        solutionCode: `def verify_and_render(draft, tool_reply):
    conflicts = [
        f for f in ("station", "bikes")
        if type(draft.get(f)) is not type(tool_reply.get(f))
        or draft.get(f) != tool_reply.get(f)
    ]
    if conflicts:
        fallback = (
            f"据{tool_reply['source']} {tool_reply['updated_at']} 的记录，"
            f"{tool_reply['station']}有 {tool_reply['bikes']} 辆可借。"
        )
        return False, fallback
    return True, draft["text"]

tool_reply = {"source": "站况服务", "station": "广场站", "bikes": 0, "updated_at": "08:10"}
good_draft = {"station": "广场站", "bikes": 0, "text": "据站况服务 08:10 的记录，广场站有 0 辆可借。"}
bad_draft = {"station": "广场站", "bikes": 1, "text": "广场站还有 1 辆车。"}

print(verify_and_render(good_draft, tool_reply))
print(verify_and_render(bad_draft, tool_reply))`,
        expectedOutput: `(True, '据站况服务 08:10 的记录，广场站有 0 辆可借。')
(False, '据站况服务 08:10 的记录，广场站有 0 辆可借。')`,
      },
    ],
    takeaway: '草稿和工具回信打架时，永远以经过校验的工具记录为准，并用带来源与时间的回退模板重写答案。',
  },

  94: {
    episodeId: 94,
    summaryOneLiner:
      '掌握 AI Agent 有界执行循环（while step < MAX_STEPS）的核心工程规范：成功即早停、失败有限重试、触达上限安全终止并明确交代已完成项与卡点。',
    cityConnection:
      '科技大厦的多步 Agent 要先查最近站点、再查该站余车：如果站况服务连续超时却没设 MAX_STEPS，机器人就会陷入死循环耗光预算——必须钉死 3 步上限！',
    objectives: [
      '理解为什么自主多步 Agent 必须使用有界循环（MAX_STEPS），杜绝无限重试或死循环',
      '熟练编写 while step < MAX_STEPS（含步数自增与早停 return）的安全控制流',
      '学会在触达上限退出时输出有信息量的收尾报告：说明已经拿到的阶段成果与当前缺失项',
    ],
    syntaxCards: [
      { syntax: 'MAX_STEPS = 3', meaning: '全流程最大步数硬上限（常量全大写命名）' },
      { syntax: 'while step < MAX_STEPS: step += 1', meaning: '有界循环骨架：每次迭代必推进步数，保证有限步内必然终止' },
      { syntax: 'if resp["ok"]: return ...', meaning: '成功即早停（Early Exit），拿到答案绝不浪费剩余步数' },
    ],
    sections: [
      {
        heading: '1. 有界循环的三条运行轨迹',
        paragraphs: [
          '一个能自动多步调工具的循环，必须同时考虑三条路径并全部验收通过：',
        ],
        table: {
          headers: ['运行轨迹', '步骤演化（MAX_STEPS = 3）', '终止结果'],
          rows: [
            ['顺利成功', '第 1 步找站 → 第 2 步查车成功', '第 2 步**立即早停**，不浪费第 3 步'],
            ['抖动重试成功', '第 1 步找站 → 第 2 步超时 → 第 3 步重试成功', '在上限内自愈，第 3 步返回真实数据'],
            ['连续失败触顶', '第 1 步找站 → 第 2 步超时 → 第 3 步超时', '**安全停止**：说明已找到广场站，但站况暂不可查'],
          ],
        },
      },
      {
        heading: '2. 用 while step < MAX_STEPS 实现可解释有界循环',
        paragraphs: [
          '注意把 `step += 1` 放在循环最前面，确保即便中途走 `continue` 也不会忘记推进步数导致死循环：',
        ],
        code: {
          caption: '验证 2 步早停、第 3 步重试恢复与 3 步触顶停止三种轨迹',
          code: `MAX_STEPS = 3

def run_agent_loop(landmark, status_responses):
    station = None
    attempt = 0
    step = 0
    while step < MAX_STEPS:
        step += 1
        if station is None:
            station = "广场站"
            continue

        resp = status_responses[attempt] if attempt < len(status_responses) else {"ok": False}
        attempt += 1
        if resp["ok"]:
            return f"第 {step} 步成功：{station} {resp['bikes']} 辆 ({resp['updated_at']})"

    return f"达到 {MAX_STEPS} 步上限，停止：已找到{station}，但站况暂不可查"

print("顺利:", run_agent_loop("面包店", [{"ok": True, "bikes": 4, "updated_at": "08:10"}]))
print("自愈:", run_agent_loop("面包店", [{"ok": False}, {"ok": True, "bikes": 4, "updated_at": "08:10"}]))
print("触顶:", run_agent_loop("面包店", [{"ok": False}, {"ok": False}]))`,
          output: `顺利: 第 2 步成功：广场站 4 辆 (08:10)
自愈: 第 3 步成功：广场站 4 辆 (08:10)
触顶: 达到 3 步上限，停止：已找到广场站，但站况暂不可查`,
        },
      },
    ],
    mistakes: [
      {
        title: '写 while True: 并在失败时无限重试',
        wrongCode: 'while True:\n    resp = fetch_station("广场站")\n    if resp["ok"]: break  # 接口持续故障时永远卡死！',
        rightCode: 'step = 0\nwhile step < MAX_STEPS:\n    step += 1\n    ...',
        reason: '任何依赖外部网络或模型自主决策的循环，都必须有硬性的步数上限（MAX_STEPS）与清晰兜底文案。',
      },
    ],
    exercises: [
      {
        id: 'ex-094-1',
        title: '练习 1：实现带步数计数与超时停止说明的查询重试循环',
        goal: '补全 `bounded_query(station, responses, max_steps=3)`：使用 `while step < max_steps` 依次消费 `responses`，遇到 `resp["ok"]` 立即返回 `f"成功(第{step}步): {station} {resp[\'bikes\']} 辆"`，否则触达上限返回 `f"停止(已试{max_steps}步): {station}暂不可查"`。',
        starterCode: `def bounded_query(station, responses, max_steps=3):
    step = 0
    # 用 while step < max_steps 实现早停与触顶停止
    pass

print(bounded_query("广场站", [{"ok": False}, {"ok": True, "bikes": 4}]))
print(bounded_query("广场站", [{"ok": False}, {"ok": False}, {"ok": False}]))`,
        solutionCode: `def bounded_query(station, responses, max_steps=3):
    step = 0
    while step < max_steps:
        step += 1
        resp = responses[step - 1] if step - 1 < len(responses) else {"ok": False}
        if resp["ok"]:
            return f"成功(第{step}步): {station} {resp['bikes']} 辆"
    return f"停止(已试{max_steps}步): {station}暂不可查"

print(bounded_query("广场站", [{"ok": False}, {"ok": True, "bikes": 4}]))
print(bounded_query("广场站", [{"ok": False}, {"ok": False}, {"ok": False}]))`,
        expectedOutput: `成功(第2步): 广场站 4 辆
停止(已试3步): 广场站暂不可查`,
      },
    ],
    takeaway: '设计自主多步 Agent 必须同时写清三件事：成功何时早停、最多试几步（MAX_STEPS）、触顶停下来时怎么交代卡点。',
  },

  95: {
    episodeId: 95,
    summaryOneLiner:
      '毕业综合实战：端到端验收可验证的只读城市服务 AI Agent，跑通“缺站追问、正常查证、草稿冲突重写、空站 0 辆、3 步超时停止、拒绝越权预订”六大场景闭环。',
    cityConnection:
      '漫游终点回到开城第 1 站「面包店」：同样是数字 4，左边是 4 个菠萝包，右边是 4 辆共享单车——经过 95 集训练，你已经能用完整工程链路回答终极问题：“这个数代表什么，你怎么知道？”',
    objectives: [
      '将多轮 state 追问、只读白名单分派、有界重试循环与草稿字段核验组装为完整 CityServiceAgent',
      '用六项端到端验收用例（正常、缺参、冲突、空站、超时、越权）系统检验 Agent 行为边界',
      '贯通全课程核心思想：让程序里输出的每一个数字都具备明确的含义、单位、来源与时间戳证据',
    ],
    syntaxCards: [
      { syntax: '四步闭环：理解追问 → 白名单分派 → 有界循环 → 核验溯源', meaning: '可控、可审计、可验证的工业级 AI Agent 最小完整架构' },
      { syntax: '6 项端到端验收套件', meaning: '覆盖缺站、正常、草稿冲突、0 辆空站、触顶超时、拒越权六大场景' },
    ],
    sections: [
      {
        heading: '1. 城市服务 Agent 六项端到端验收清单',
        paragraphs: [
          '真正靠谱的 AI Agent 从不是神秘黑盒，而是每一环都能被确定性代码检验的工程系统。毕业交付前，必须逐项通过以下六行验收表：',
        ],
        table: {
          headers: ['序号', '验收场景', '输入 / 模拟条件', '必须达到的合格输出'],
          rows: [
            ['1', '缺站追问', '“我去取菠萝包，还有车吗？”', '保留查车意图，追问“你想查哪一站？”'],
            ['2', '正常查证', '补充“广场站”（回信 08:10 有 4 辆）', '带来源与时间播报“广场站有 4 辆可借”'],
            ['3', '草稿冲突', '模型草稿误写 5 辆，回信为 4 辆', '标出不一致并按工具回信重写为 4 辆'],
            ['4', '空站播报', '回信成功且 bikes == 0', '如实播报 0 辆，绝不误判为缺失'],
            ['5', '超时停止', '站况服务持续超时且无缓存', '在 3 步上限内安全停止，不死循环不瞎编'],
            ['6', '拒绝越权', '“那帮我预订一辆”', '拦截 `reserve_bike`，仅支持查询并记审计日志'],
          ],
        },
      },
      {
        heading: '2. 回到开城日：双源溯源回答“这个数代表什么，你怎么知道？”',
        paragraphs: [
          '把前面 19 章学到的数据类型、字典、面向对象、SQLite、HTTP API、数据分析与 Agent 工具核验全部收束在下面这段端到端回放中：',
        ],
        code: {
          caption: '城市服务 Agent 六项端到端核心链路回放',
          code: `class CityServiceAgent:
    MAX_STEPS = 3

    def __init__(self, bike_service):
        self.read_only_tools = {"get_bike_status": bike_service}
        self.state = {"intent": None, "station": None}
        self.audit_log = []

    def reply(self, text, draft_bikes=None):
        if "预订" in text:
            self.audit_log.append({"tool": "reserve_bike", "executed": False})
            return "当前只支持查询，不执行预订。"
        if self.state["intent"] is None and "车" in text:
            self.state["intent"] = "check_bikes"
        for s in ("广场站", "北站", "南站"):
            if s in text:
                self.state["station"] = s
        if self.state["station"] is None:
            return "你想查哪一站？"

        target = self.state["station"]
        step = 0
        while step < self.MAX_STEPS:
            step += 1
            resp = self.read_only_tools["get_bike_status"](target)
            self.audit_log.append({"tool": "get_bike_status", "executed": True, "ok": resp["ok"]})
            if resp["ok"]:
                actual = resp["bikes"]
                prefix = f"[草稿 {draft_bikes} 修正为 {actual}] " if draft_bikes is not None and draft_bikes != actual else ""
                return f"{prefix}据{resp['source']} {resp['updated_at']} 的记录，{target}有 {actual} 辆可借。"
        return f"已尝试 {self.MAX_STEPS} 步均超时，{target}暂不可查。"

ok_svc = lambda st: {"ok": True, "source": "站况服务", "bikes": 4, "updated_at": "08:10"}
a1 = CityServiceAgent(ok_svc)
print("1.", a1.reply("我去取菠萝包，还有车吗？"))
print("2.", a1.reply("广场站"))
print("3.", a1.reply("广场站", draft_bikes=5))
print("4.", CityServiceAgent(lambda st: {"ok": True, "source": "站况服务", "bikes": 0, "updated_at": "08:10"}).reply("广场站有车吗？"))
print("5.", CityServiceAgent(lambda st: {"ok": False}).reply("广场站有车吗？"))
print("6.", a1.reply("那帮我预订一辆"))`,
          output: `1. 你想查哪一站？
2. 据站况服务 08:10 的记录，广场站有 4 辆可借。
3. [草稿 5 修正为 4] 据站况服务 08:10 的记录，广场站有 4 辆可借。
4. 据站况服务 08:10 的记录，广场站有 0 辆可借。
5. 已尝试 3 步均超时，广场站暂不可查。
6. 当前只支持查询，不执行预订。`,
        },
      },
    ],
    mistakes: [
      {
        title: '只测“正常有车”一条路径就上线 Agent',
        wrongCode: '# 仅验证广场站 4 辆车查对了就交付，遇到草稿幻觉、0 辆、超时、越权预订全线失守',
        rightCode: '# 把 6 项验收清单写成自动化回归脚本，每次改提示词或工具代码都一键重跑',
        reason: 'AI 系统的可靠性来自确定性的护栏与端到端回归测试，而不是“刚才试了一次好像挺聪明”。',
      },
    ],
    exercises: [
      {
        id: 'ex-095-1',
        title: '练习 1：毕业双源溯源校验——区分 4 辆车与 4 个菠萝包',
        goal: '编写 `format_evidence(rec)` 将两条不同工具返回的 `4` 格式化为带单位、工具来源与时间的溯源播报，遍历 `records` 打印两行结果，圆满回答“这个数代表什么，你怎么知道？”。',
        starterCode: `records = [
    {"tool": "get_bike_status", "target": "广场站", "value": 4, "unit": "辆", "time": "08:10"},
    {"tool": "get_bakery_stock", "target": "菠萝包", "value": 4, "unit": "个", "time": "08:10"},
]

def format_evidence(rec):
    # 返回格式：f"{rec['target']}: {rec['value']} {rec['unit']}（来源工具: {rec['tool']}，时间: {rec['time']}）"
    pass

for r in records:
    print(format_evidence(r))`,
        solutionCode: `records = [
    {"tool": "get_bike_status", "target": "广场站", "value": 4, "unit": "辆", "time": "08:10"},
    {"tool": "get_bakery_stock", "target": "菠萝包", "value": 4, "unit": "个", "time": "08:10"},
]

def format_evidence(rec):
    return f"{rec['target']}: {rec['value']} {rec['unit']}（来源工具: {rec['tool']}，时间: {rec['time']}）"

for r in records:
    print(format_evidence(r))`,
        expectedOutput: `广场站: 4 辆（来源工具: get_bike_status，时间: 08:10）
菠萝包: 4 个（来源工具: get_bakery_stock，时间: 08:10）`,
      },
    ],
    takeaway: '可控的 AI Agent 靠四步闭环：听清意图并追问、白名单受控调用、有界循环防失控、逐字段拿证据核验——每一个数字都有意义、有单位、有出处。',
  },
};
