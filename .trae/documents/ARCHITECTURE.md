# 小学生成长学习助手 - 技术架构文档

## 1. 架构设计

### 1.1 系统架构图

```mermaid
flowchart TB
    subgraph Frontend["前端层 - React SPA"]
        A[仪表盘首页]
        B[学生管理]
        C[错题本系统]
        D[AI学习伴侣]
        E[练习中心]
        F[学习报告]
    end

    subgraph StateLayer["状态管理层"]
        G[React Context]
        H[LocalStorage持久化]
    end

    subgraph AgentLayer["AI Agent层"]
        I[错题分析引擎]
        J[讲解生成器]
        K[练习推荐器]
    end

    subgraph DataLayer["数据层"]
        L[(本地JSON存储)]
    end

    Frontend <--> StateLayer
    StateLayer <--> DataLayer
    D <--> AgentLayer
    AgentLayer --> StateLayer
```

### 1.2 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| **框架** | React 18 + Vite | 现代化组件化开发 |
| **样式** | TailwindCSS 3 | 原子化CSS，快速构建UI |
| **状态管理** | React Context + useReducer | 轻量级状态管理 |
| **数据存储** | LocalStorage + JSON | 本地持久化，无需后端 |
| **图表** | Recharts | 数据可视化 |
| **AI模拟** | 本地规则引擎 + 模板 | 模拟AI Agent行为 |

---

## 2. 路由定义

| 路由 | 页面组件 | 功能说明 |
|------|---------|---------|
| `/` | Dashboard | 仪表盘首页，学生概览 |
| `/students` | StudentList | 学生列表管理 |
| `/students/:id` | StudentDetail | 学生详情，学科进度 |
| `/mistakes` | MistakeBook | 错题本，错题列表 |
| `/ai-tutor` | AITutor | AI伴侣对话界面 |
| `/practice` | PracticeCenter | 练习中心，推荐练习 |
| `/reports` | ReportPage | 学习报告，周报月报 |

---

## 3. 数据模型定义

### 3.1 数据实体ER图

```mermaid
erDiagram
    STUDENT {
        string id PK
        string name
        int grade "1-6"
        string avatar
        timestamp createdAt
    }

    SUBJECT {
        string id PK
        string name
        string grade
    }

    MISTAKE {
        string id PK
        string studentId FK
        string subjectId FK
        string question "错题内容"
        string answer "正确答案"
        string userAnswer "学生答案"
        string errorType "计算错误/概念不清/审题问题"
        string aiExplanation "AI讲解"
        boolean mastered "是否已掌握"
        timestamp createdAt
        timestamp masteredAt
    }

    PRACTICE {
        string id PK
        string studentId FK
        string subjectId FK
        string title
        string[] questions
        int correctCount
        int totalCount
        timestamp completedAt
    }

    LEARNING_RECORD {
        string id PK
        string studentId FK
        int durationMinutes
        int mistakesAdded
        int mistakesMastered
        date recordDate
    }

    STUDENT ||--o{ MISTAKE : has
    STUDENT ||--o{ PRACTICE : completes
    STUDENT ||--o{ LEARNING_RECORD : generates
    SUBJECT ||--o{ MISTAKE : contains
    SUBJECT ||--o{ PRACTICE : assigned
```

### 3.2 数据类型定义

```typescript
interface Student {
  id: string;
  name: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  avatar: string;
  createdAt: string;
}

interface Subject {
  id: string;
  name: string;
  grade: number;
  color: string;
  icon: string;
}

interface Mistake {
  id: string;
  studentId: string;
  subjectId: string;
  question: string;
  answer: string;
  userAnswer: string;
  errorType: 'calculation' | 'concept' | 'reading' | 'logic';
  aiExplanation: string;
  mastered: boolean;
  createdAt: string;
  masteredAt?: string;
}

interface Practice {
  id: string;
  studentId: string;
  subjectId: string;
  title: string;
  questions: PracticeQuestion[];
  correctCount: number;
  totalCount: number;
  completedAt: string;
}

interface LearningRecord {
  id: string;
  studentId: string;
  durationMinutes: number;
  mistakesAdded: number;
  mistakesMastered: number;
  recordDate: string;
}
```

---

## 4. 组件架构

### 4.1 组件层次结构

```
App
├── Layout
│   ├── Sidebar (导航)
│   ├── Header (标题/用户)
│   └── Content (页面内容)
│
├── Pages
│   ├── Dashboard
│   │   ├── StudentCard
│   │   ├── TodayStats
│   │   └── QuickActions
│   │
│   ├── StudentList
│   │   ├── StudentForm (添加/编辑)
│   │   └── StudentCard
│   │
│   ├── StudentDetail
│   │   ├── SubjectProgress (环形图)
│   │   ├── RecentPerformance
│   │   └── WeakSubjects
│   │
│   ├── MistakeBook
│   │   ├── MistakeFilter
│   │   ├── MistakeCard
│   │   └── MistakeDetail
│   │
│   ├── AITutor
│   │   ├── ChatMessage
│   │   ├── QuestionInput
│   │   └── ExplanationCard
│   │
│   ├── PracticeCenter
│   │   ├── RecommendedPractice
│   │   ├── PracticeCard
│   │   └── HistoryList
│   │
│   └── ReportPage
│       ├── WeeklyReport
│       ├── MonthlyReport
│       └── ProgressChart
│
└── Shared
    ├── Button
    ├── Card
    ├── Modal
    ├── Badge
    └── Chart
```

---

## 5. AI Agent 模拟实现

### 5.1 错题分析规则引擎

```javascript
// 错误类型识别规则
const errorTypeRules = {
  calculation: ['算错', '计算错误', '+-×÷', '得数'],
  concept: ['不懂', '概念', '原理', '为什么'],
  reading: ['看错', '审题', '没看清', '理解错'],
  logic: ['思路', '逻辑', '怎么想', '方法']
};

// AI讲解模板
const explanationTemplates = {
  calculation: `这道题考查的是【计算能力】。
第1步：仔细读题，找出所有数字和运算符号
第2步：按照运算顺序进行计算
第3步：验算一遍，确保答案正确

小技巧：可以用草稿纸把计算过程写下来，避免心算出错哦！`,

  concept: `这道题考查的是【概念理解】。
首先，让我们理解这道题涉及的核心概念：
1. 找出题目中的关键词
2. 联系学过的知识点
3. 根据概念判断正确答案

记住这个知识点，下次遇到类似的题目就能轻松解决啦！`,

  reading: `这道题的关键在于【审题】。
1. 先通读一遍题目，了解在问什么
2. 找出题目中的"陷阱"（比如"不正确"、"除外"等）
3. 再读一遍，确认每个条件都看清楚了

审题是解题的第一步，一定要仔细再仔细！`,

  logic: `这道题需要用到【逻辑思维】。
解题思路：
1. 分析已知条件有哪些
2. 找出条件之间的联系
3. 按照合理的步骤推导答案

让我们一步步来，相信你一定能搞懂的！`
};
```

### 5.2 练习推荐算法

```javascript
// 基于错题类型的练习推荐
function recommendPractice(mistakes, studentId) {
  // 1. 统计各类型的错题数量
  const mistakeTypes = countByType(mistakes);

  // 2. 优先推荐错题最多的类型
  const priority = Object.entries(mistakeTypes)
    .sort((a, b) => b[1] - a[1])
    .map(([type]) => type);

  // 3. 生成对应练习
  return priority.map(type => generatePractice(type));
}
```

---

## 6. 存储方案

### 6.1 LocalStorage 结构

```javascript
const STORAGE_KEYS = {
  STUDENTS: 'study_assistant_students',
  SUBJECTS: 'study_assistant_subjects',
  MISTAKES: 'study_assistant_mistakes',
  PRACTICES: 'study_assistant_practices',
  RECORDS: 'study_assistant_records',
  SETTINGS: 'study_assistant_settings'
};
```

### 6.2 数据初始化

```javascript
// 初始化学科数据 (1-6年级标准学科)
const defaultSubjects = {
  1: ['语文', '数学'],
  2: ['语文', '数学'],
  3: ['语文', '数学', '英语'],
  4: ['语文', '数学', '英语', '科学'],
  5: ['语文', '数学', '英语', '科学', '道德与法治'],
  6: ['语文', '数学', '英语', '科学', '道德与法治', '艺术']
};
```

---

## 7. 项目文件结构

```
study-companion/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    │
    ├── contexts/
    │   ├── AppContext.jsx
    │   └── StudentContext.jsx
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Layout.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── Header.jsx
    │   │
    │   ├── shared/
    │   │   ├── Button.jsx
    │   │   ├── Card.jsx
    │   │   ├── Modal.jsx
    │   │   ├── Badge.jsx
    │   │   └── Avatar.jsx
    │   │
    │   └── charts/
    │       ├── ProgressRing.jsx
    │       └── TrendChart.jsx
    │
    ├── pages/
    │   ├── Dashboard.jsx
    │   ├── StudentList.jsx
    │   ├── StudentDetail.jsx
    │   ├── MistakeBook.jsx
    │   ├── AITutor.jsx
    │   ├── PracticeCenter.jsx
    │   └── ReportPage.jsx
    │
    ├── services/
    │   ├── storage.js
    │   ├── aiEngine.js
    │   └── dataInit.js
    │
    ├── hooks/
    │   ├── useLocalStorage.js
    │   └── useStudents.js
    │
    └── utils/
        ├── constants.js
        └── helpers.js
```

---

## 8. 开发规范

### 8.1 样式规范
- 使用 TailwindCSS 原子化类名
- 自定义颜色通过 CSS 变量定义
- 响应式断点：sm(640px), md(768px), lg(1024px), xl(1280px)

### 8.2 组件规范
- 函数式组件 + Hooks
- PropTypes 类型检查
- 组件文件以 PascalCase 命名

### 8.3 状态管理规范
- 使用 Context 共享全局状态
- 组件内部使用 useState 管理局部状态
- 数据变更通过 reducer 统一处理
