import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { ChatMessage } from '../types';
import { analyzeMistake, sendChatMessage, getStudyAdvice } from '../services/aiEngine';
import { generateId, formatTime } from '../utils/helpers';
import { SUBJECTS_BY_GRADE } from '../utils/constants';
import { Send, Sparkles, Lightbulb, BookOpen, RefreshCw, Loader2, GraduationCap } from 'lucide-react';

export default function AITutor() {
  const location = useLocation();
  const { students, currentStudentId, mistakes, addMistake, updateMistake } = useAppStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const currentStudent = students.find(s => s.id === currentStudentId);
  const initialMistake = location.state?.mistake;
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `你好呀！👋 我是你的AI学习伙伴！\n\n我可以帮你：\n📚 分析错题，找出错误原因\n💡 逐步讲解，帮你理清思路\n🎯 推荐练习，巩固所学知识\n\n有不懂的题目可以发给我，我来帮你讲解！`,
      timestamp: new Date().toISOString()
    }
  ]);
  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvice, setShowAdvice] = useState(false);
  const [adviceContent, setAdviceContent] = useState('');
  
  const [formData, setFormData] = useState({
    subjectId: '',
    question: '',
    answer: '',
    userAnswer: ''
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (initialMistake) {
      setFormData({
        subjectId: initialMistake.subjectId,
        question: initialMistake.question,
        answer: initialMistake.answer,
        userAnswer: initialMistake.userAnswer || ''
      });
      handleAnalyze(initialMistake.question, initialMistake.userAnswer, initialMistake.answer, initialMistake.subjectId);
    }
  }, [initialMistake]);

  const handleAnalyze = async (question: string, userAnswer: string, correctAnswer: string, subjectId: string) => {
    if (!question || !correctAnswer) return;
    
    setIsLoading(true);
    
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: `帮我分析这道题：\n${question}\n\n我的答案：${userAnswer || '未记录'}\n正确答案：${correctAnswer}`,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    try {
      const response = await analyzeMistake(question, userAnswer, correctAnswer, subjectId);
      
      setMessages(prev => [...prev, response.message]);
      
      if (currentStudent && subjectId) {
        const existingMistake = mistakes.find(m => 
          m.studentId === currentStudent.id && 
          m.question === question
        );
        
        if (existingMistake) {
          updateMistake(existingMistake.id, { aiExplanation: response.message.content });
        } else {
          addMistake({
            studentId: currentStudent.id,
            subjectId,
            question,
            answer: correctAnswer,
            userAnswer,
            errorType: 'calculation',
            aiExplanation: response.message.content,
            mastered: false
          });
        }
      }
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    
    setIsLoading(true);
    
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    
    try {
      const response = await sendChatMessage(inputValue, messages);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error('Send failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetAdvice = async () => {
    if (!currentStudent) return;
    
    setShowAdvice(true);
    setIsLoading(true);
    
    try {
      const advice = await getStudyAdvice(currentStudent.id, mistakes);
      setAdviceContent(advice);
    } catch (error) {
      console.error('Get advice failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subjects = currentStudent ? SUBJECTS_BY_GRADE[currentStudent.grade] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">AI学习伴侣</h2>
          <p className="text-gray-500 mt-1">智能分析错题，个性化学习指导</p>
        </div>
        <Button onClick={handleGetAdvice} variant="secondary" disabled={!currentStudent || isLoading}>
          <Lightbulb className="w-4 h-4" />
          学习建议
        </Button>
      </div>

      {!currentStudent && students.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-yellow-800">
            请先在仪表盘选择一位学生，或前往学生管理添加学生
          </p>
        </div>
      )}

      {currentStudent && (
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-gray-800">正在帮助：{currentStudent.avatar} {currentStudent.name}</span>
            </div>
            
            <h3 className="text-sm font-medium text-gray-700 mb-3">快速添加错题分析</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">科目</label>
                  <select
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="">选择科目</option>
                    {subjects.map(s => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs text-gray-500 mb-1">题目内容</label>
                  <input
                    type="text"
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    placeholder="请输入错题内容..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">学生答案</label>
                  <input
                    type="text"
                    value={formData.userAnswer}
                    onChange={(e) => setFormData({ ...formData, userAnswer: e.target.value })}
                    placeholder="学生写的答案"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">正确答案</label>
                  <input
                    type="text"
                    value={formData.answer}
                    onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                    placeholder="正确答案"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>
              
              <Button 
                onClick={() => handleAnalyze(formData.question, formData.userAnswer, formData.answer, formData.subjectId)}
                disabled={!formData.question || !formData.answer || !formData.subjectId || isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    分析中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    开始分析
                  </>
                )}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {showAdvice && adviceContent && (
        <Card className="border-2 border-yellow-200 bg-yellow-50">
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                <h3 className="font-bold text-gray-800">学习建议</h3>
              </div>
              <button onClick={() => setShowAdvice(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-gray-700 whitespace-pre-line">{adviceContent}</p>
          </CardBody>
        </Card>
      )}

      <Card className="min-h-[400px] flex flex-col">
        <CardBody className="flex-1 flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-gray-800">对话历史</span>
            <button
              onClick={() => setMessages([{
                id: 'welcome',
                role: 'assistant',
                content: messages[0].content,
                timestamp: new Date().toISOString()
              }])}
              className="ml-auto text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              新对话
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-[300px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                  msg.role === 'assistant' ? 'bg-blue-100' : 'bg-green-100'
                }`}>
                  {msg.role === 'assistant' ? '🤖' : '👤'}
                </div>
                <div className={`max-w-[80%] ${msg.role === 'user' ? 'text-right' : ''}`}>
                  <div className={`inline-block px-4 py-3 rounded-2xl ${
                    msg.role === 'assistant' 
                      ? 'bg-blue-50 text-gray-800' 
                      : 'bg-green-100 text-gray-800'
                  }`}>
                    <p className="whitespace-pre-line">{msg.content}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{formatTime(msg.timestamp)}</p>
                </div>
              </div>
            ))}
            
            {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-lg">
                  🤖
                </div>
                <div className="inline-block px-4 py-3 rounded-2xl bg-blue-50">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              placeholder="输入你的问题，或者输入'懂了'、'不懂'来获取帮助..."
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              disabled={isLoading}
            />
            <Button onClick={handleSendMessage} disabled={!inputValue.trim() || isLoading}>
              <Send className="w-4 h-4" />
              发送
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
