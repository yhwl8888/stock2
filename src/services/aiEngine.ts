import { ChatMessage } from '../types';
import { generateId } from '../utils/helpers';

interface AIResponse {
  message: ChatMessage;
  suggestions?: string[];
  practice?: {
    title: string;
    question: string;
    answer: string;
  }[];
}

const errorTypeRules = {
  calculation: ['算错', '计算错误', '+', '-', '×', '÷', '得数', '运算', '乘法', '除法', '加法', '减法', '错误'],
  concept: ['不懂', '概念', '原理', '为什么', '是什么', '定义', '性质', '定律'],
  reading: ['看错', '审题', '没看清', '理解错', '题意', '题目', '要求'],
  logic: ['思路', '逻辑', '怎么想', '方法', '步骤', '过程', '推理']
};

const explanationTemplates = {
  calculation: `这道题看起来是在计算上出了问题，让我们一起来分析一下吧！🔢

**第一步：仔细审题**
先看清楚题目里有哪些数字和运算符号，它们分别是...

**第二步：分步计算**
按照运算顺序（先乘除后加减，有括号先算括号）一步步来计算。

**第三步：验算检查**
把答案代回去验算一遍，看看是不是正确。

💡 **小技巧**：用草稿纸把计算过程写下来，避免心算出错哦！

来，我们重新做一遍，好不好？`,

  concept: `这道题考查的是【概念理解】，让我来帮你理清楚！📚

**理解核心概念**
首先，让我们找出这道题涉及的核心知识点：
- 这道题在问什么？
- 涉及哪个学过的概念？

**联系已有知识**
把这个新题目和学过的知识联系起来：
1. 回顾相关的定义和性质
2. 理解关键词的含义
3. 按照定义判断正确答案

**记忆小技巧**
把这个知识点总结成一句话，记住它，下次遇到类似的题目就能轻松解决啦！`,

  reading: `这道题的关键在于【审题】！让我们一起来学会仔细读题吧！🔍

**通读全文**
先不要急着回答，把题目完整地读一遍，了解在问什么。

**找出关键词**
特别注意这些"陷阱词"：
- ❌ "不正确" / "错误" / "除外"
- ❌ "至少" / "最多"
- ❌ "同时" / "或者"

**再读确认**
读第二遍，确保每个条件都看清楚、没有遗漏。

💡 审题是解题的第一步，一定要仔细再仔细！`,

  logic: `这道题需要用到【逻辑思维】！别担心，我们一步步来！🧠

**分析已知条件**
先列出题目给了哪些信息：
1. 条件A是...
2. 条件B是...

**找出联系**
分析这些条件之间有什么关系，如何一步步推导。

**按步骤解答**
按照合理的逻辑顺序推导答案：
- 第一步：根据A得出...
- 第二步：结合B得出...
- 最终答案

💡 做这类题，关键是理清思路，不要着急！`
};

function detectErrorType(question: string): 'calculation' | 'concept' | 'reading' | 'logic' {
  const lowerQuestion = question.toLowerCase();
  
  for (const [type, keywords] of Object.entries(errorTypeRules)) {
    for (const keyword of keywords) {
      if (lowerQuestion.includes(keyword.toLowerCase())) {
        return type as 'calculation' | 'concept' | 'reading' | 'logic';
      }
    }
  }
  
  return 'calculation';
}

function generateFollowUpQuestions(errorType: string): string[] {
  const questions: Record<string, string[]> = {
    calculation: [
      '你能把这道题的运算过程写出来吗？',
      '要不要我出几道类似的计算题练习一下？',
      '记住运算顺序很重要，你还记得先乘除后加减吗？'
    ],
    concept: [
      '你能用自己的话说说这个概念吗？',
      '我们一起回忆一下相关的知识点吧！',
      '要不要看看类似的例题？'
    ],
    reading: [
      '这道题的关键词是什么？',
      '你有没有漏掉什么条件？',
      '再读一遍题目，看看有什么提示？'
    ],
    logic: [
      '你能说说你的解题思路吗？',
      '我们一起画个图来理解这道题？',
      '试试把这道题分解成几个小问题？'
    ]
  };
  
  return questions[errorType] || questions.calculation;
}

function generatePractice(errorType: string, subjectId: string): { title: string; question: string; answer: string } {
  const practices: Record<string, { title: string; question: string; answer: string }[]> = {
    calculation: [
      { title: '加法练习', question: '23 + 47 = ?', answer: '70' },
      { title: '减法练习', question: '85 - 36 = ?', answer: '49' },
      { title: '乘法练习', question: '12 × 7 = ?', answer: '84' },
      { title: '除法练习', question: '96 ÷ 8 = ?', answer: '12' },
      { title: '混合运算', question: '3 × 4 + 5 × 2 = ?', answer: '22' }
    ],
    concept: [
      { title: '概念辨析', question: '什么是奇数和偶数？举例说明。', answer: '能被2整除的数是偶数，如2、4、6；不能被2整除的数是奇数，如1、3、5。' },
      { title: '定义理解', question: '什么是面积？请用自己的话说。', answer: '面积是指平面图形所占空间的大小，通常用单位面积来测量。' }
    ],
    reading: [
      { title: '审题训练', question: '小明有12颗糖，给了小红5颗，又买了8颗，小明现在有多少颗糖？', answer: '12 - 5 + 8 = 15颗' },
      { title: '关键词识别', question: '找出下面题目中的关键词："不正确"、"除外"等词要注意什么？', answer: '这些词是"陷阱词"，表示答案与字面意思相反。' }
    ],
    logic: [
      { title: '推理练习', question: '如果 A > B，B > C，那么 A 和 C 谁大？', answer: 'A > C' },
      { title: '步骤分析', question: '计算 2 + 3 × 4，第一步算什么？', answer: '先算乘法 3 × 4 = 12，再算加法 2 + 12 = 14' }
    ]
  };
  
  const pool = practices[errorType] || practices.calculation;
  return pool[Math.floor(Math.random() * pool.length)];
}

export async function analyzeMistake(
  question: string,
  userAnswer: string,
  correctAnswer: string,
  subjectId: string
): Promise<AIResponse> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  
  const errorType = detectErrorType(question);
  const explanation = explanationTemplates[errorType as keyof typeof explanationTemplates];
  
  const message: ChatMessage = {
    id: generateId(),
    role: 'assistant',
    content: explanation,
    timestamp: new Date().toISOString()
  };
  
  const practice = generatePractice(errorType, subjectId);
  
  return {
    message,
    suggestions: generateFollowUpQuestions(errorType),
    practice: [practice]
  };
}

export async function sendChatMessage(
  message: string,
  chatHistory: ChatMessage[]
): Promise<ChatMessage> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  
  const errorType = detectErrorType(message);
  
  let response: string;
  const lastMessage = chatHistory[chatHistory.length - 1];
  
  if (message.includes('不懂') || message.includes('不明白') || message.includes('怎么')) {
    response = `没关系，让我们换个方式来理解！🌟\n\n${explanationTemplates[errorType]}\n\n试试用自己的话说说你对这道题的理解，我再帮你纠正好不好？`;
  } else if (message.includes('对') || message.includes('会了') || message.includes('懂了')) {
    response = `太棒了！🎉 你这么快就理解了！\n\n我们来做一道类似的练习题，巩固一下今天学到的内容吧！\n\n${generatePractice(errorType, '').question}`;
  } else if (message.includes('累') || message.includes('休息') || message.includes('不想')) {
    response = `学习也要注意休息哦！🌈\n\n不如休息5分钟，喝点水，活动一下身体。\n\n休息好了我们再继续，保持好状态才能学得更好！`;
  } else {
    response = `嗯嗯，你说得很有道理！👍\n\n让我想想怎么帮你...\n\n根据我们之前的讨论，这道题的关键是...\n\n要不再看一遍讲解，或者我给你出一道练习题？`;
  }
  
  return {
    id: generateId(),
    role: 'assistant',
    content: response,
    timestamp: new Date().toISOString()
  };
}

export async function getStudyAdvice(studentId: string, mistakes: any[]): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  
  const unmasteredMistakes = mistakes.filter(m => !m.mastered);
  const byType: Record<string, number> = unmasteredMistakes.reduce((acc, m) => {
    acc[m.errorType] = (acc[m.errorType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const sortedTypes: [string, number][] = Object.entries(byType).sort((a, b) => (b[1] as number) - (a[1] as number));
  
  if (sortedTypes.length === 0) {
    return `🎉 太棒了！${mistakes.length > 0 ? '你已经掌握了所有的错题！' : '目前还没有错题记录，继续保持！'}\n\n建议：每天坚持练习一点点，积少成多，你一定会越来越棒的！💪`;
  }
  
  const topType = sortedTypes[0];
  const typeLabels: Record<string, string> = {
    calculation: '计算能力',
    concept: '概念理解',
    reading: '审题技巧',
    logic: '逻辑思维'
  };
  
  const advice: Record<string, string> = {
    calculation: '建议每天做10道计算题，提高计算的准确率和速度。可以用计时器，增加紧迫感！',
    concept: '建议把重要的概念写在小卡片上，随时拿出来复习。遇到不懂的要及时问老师或家长。',
    reading: '建议读题时用手指着每个字慢慢读，养成圈画关键词的习惯。慢慢来，不要急！',
    logic: '建议多做思维训练题，学会画图分析。遇到难题可以先画个草图帮助理解。',
  };
  
  return `📋 学习报告\n\n目前你有 ${unmasteredMistakes.length} 道错题还没有掌握，主要集中在 ${typeLabels[topType[0]]} 方面。\n\n💡 建议：\n${advice[topType[0]]}\n\n坚持每天进步一点点，你一定可以攻克这些难题的！加油！🌟`;
}
