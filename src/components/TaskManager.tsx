'use client'; 

import React, { useState } from 'react';
import { Plus, Calendar, Check, X, Clock, AlertCircle } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [sortBy, setSortBy] = useState('dueDate');

  // タスクを追加
  const addTask = () => {
    if (newTask.title.trim()) {
      const task: Task = {
        id: Date.now(),
        ...newTask,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks([...tasks, task]);
      setNewTask({ title: '', description: '', dueDate: '' });
      setShowAddForm(false);
    }
  };

  // タスクを完了/未完了に切り替え
  const toggleTask = (id: number) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // タスクを削除
  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  // タスクをソート
  const sortedTasks = [...tasks].sort((a: Task, b: Task) => {
    if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return 0;
  });

  // 期限が近いかチェック
  const isUrgent = (dueDate: string): boolean => {
    if (!dueDate) return false;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  // 期限が過ぎているかチェック
  const isOverdue = (dueDate: string): boolean => {
    if (!dueDate) return false;
    const today = new Date();
    const due = new Date(dueDate);
    return due < today;
  };

  // 日付をフォーマット
  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', { 
      month: 'short', 
      day: 'numeric',
      weekday: 'short'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-6 border border-green-100">
          <h1 className="text-3xl font-bold text-green-800 mb-2">タスク管理</h1>
          <p className="text-green-600">効率的にタスクを管理しましょう</p>
        </div>

        {/* コントロールパネル */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-6 border border-green-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Plus size={20} />
                新しいタスク
              </button>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-green-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-green-300 text-green-700"
              >
                <option value="dueDate">期限順</option>
              </select>
            </div>
            
            <div className="text-green-600">
              合計: {tasks.length}件 | 完了: {tasks.filter(t => t.completed).length}件
            </div>
          </div>
        </div>

        {/* タスク追加フォーム */}
        {showAddForm && (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-6 border border-green-100 animate-in slide-in-from-top duration-300">
            <h3 className="text-lg font-semibold text-green-800 mb-4">新しいタスクを追加</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="タスクのタイトル"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                className="w-full border border-green-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-300 bg-white"
              />
              <textarea
                placeholder="詳細説明（任意）"
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                className="w-full border border-green-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-300 bg-white h-20 resize-none"
              />
              <input
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                className="w-full sm:w-auto border border-green-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-300 bg-white"
              />
              <div className="flex gap-3">
                <button
                  onClick={addTask}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-xl transition-all duration-200"
                >
                  追加
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewTask({ title: '', description: '', dueDate: '' });
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-xl transition-all duration-200"
                >
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {/* タスクリスト */}
        <div className="space-y-4">
          {sortedTasks.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-12 text-center border border-green-100">
              <div className="text-green-400 mb-4">
                <Calendar size={64} className="mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-green-700 mb-2">タスクがありません</h3>
              <p className="text-green-500">新しいタスクを追加してみましょう</p>
            </div>
          ) : (
            sortedTasks.map(task => (
              <div
                key={task.id}
                className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border transition-all duration-300 hover:shadow-xl ${
                  task.completed 
                    ? 'border-green-200 opacity-75' 
                    : isOverdue(task.dueDate)
                    ? 'border-red-200 bg-red-50/50'
                    : isUrgent(task.dueDate)
                    ? 'border-yellow-200 bg-yellow-50/50'
                    : 'border-green-100'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                        task.completed 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-green-300 hover:border-green-500'
                      }`}
                    >
                      {task.completed && <Check size={16} />}
                    </button>
                    
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold mb-2 ${
                        task.completed ? 'line-through text-gray-500' : 'text-green-800'
                      }`}>
                        {task.title}
                      </h3>
                      
                      {task.description && (
                        <p className={`text-sm mb-3 ${
                          task.completed ? 'text-gray-400' : 'text-green-600'
                        }`}>
                          {task.description}
                        </p>
                      )}
                      
                      {task.dueDate && (
                        <div className={`flex items-center gap-2 text-sm ${
                          task.completed 
                            ? 'text-gray-400' 
                            : isOverdue(task.dueDate)
                            ? 'text-red-600'
                            : isUrgent(task.dueDate)
                            ? 'text-yellow-600'
                            : 'text-green-600'
                        }`}>
                          {isOverdue(task.dueDate) ? (
                            <AlertCircle size={16} />
                          ) : (
                            <Clock size={16} />
                          )}
                          {formatDate(task.dueDate)}
                          {isOverdue(task.dueDate) && !task.completed && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                              期限切れ
                            </span>
                          )}
                          {isUrgent(task.dueDate) && !task.completed && !isOverdue(task.dueDate) && (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                              まもなく期限
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors duration-200 p-1"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
