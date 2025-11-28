import React, { useState, useEffect, useCallback } from 'react';
import { Plus, ListTodo, Calendar, CheckCircle2, Layout } from 'lucide-react';
import { Task, SubTask, FilterType } from './types';
import { TodoItem } from './components/TodoItem';
import { breakDownTaskWithGemini } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [tasks, setTasks] = useState<Task[]>(() => {
    // Load from local storage on initial render
    try {
      const saved = localStorage.getItem('smarttasks-data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
    return [];
  });

  const [newTaskText, setNewTaskText] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('smarttasks-data', JSON.stringify(tasks));
  }, [tasks]);

  // --- Handlers ---

  const addTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
      subtasks: []
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskText('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        subtasks: task.subtasks.map(st => 
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        )
      };
    }));
  };

  const handleBreakdown = async (taskId: string) => {
    const taskToBreakdown = tasks.find(t => t.id === taskId);
    if (!taskToBreakdown || taskToBreakdown.isBreakingDown) return;

    // Set loading state
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, isBreakingDown: true } : t
    ));

    try {
      const steps = await breakDownTaskWithGemini(taskToBreakdown.text);
      
      const newSubtasks: SubTask[] = steps.map(step => ({
        id: crypto.randomUUID(),
        text: step,
        completed: false
      }));

      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, isBreakingDown: false, subtasks: newSubtasks } : t
      ));
    } catch (error) {
      // Revert loading state on error
      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, isBreakingDown: false } : t
      ));
    }
  };

  // --- Derived State ---
  const filteredTasks = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const activeCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-primary-100 selection:text-primary-900">
      
      {/* Top Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-primary-600 to-primary-500 -z-10"></div>
      
      <main className="max-w-2xl mx-auto px-4 pt-12 pb-24">
        
        {/* Header */}
        <header className="mb-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              <CheckCircle2 size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">SmartTasks</h1>
          </div>
          <p className="text-primary-100 font-medium ml-1">
            {activeCount === 0 
              ? "All caught up! Enjoy your day." 
              : `You have ${activeCount} active ${activeCount === 1 ? 'task' : 'tasks'}`
            }
          </p>
        </header>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden ring-1 ring-slate-900/5">
          
          {/* Input Area */}
          <div className="p-6 border-b border-slate-100 bg-white sticky top-0 z-10">
            <form onSubmit={addTask} className="relative">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add a new task..."
                className="w-full pl-5 pr-14 py-4 text-lg bg-slate-50 border-2 border-slate-100 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={!newTaskText.trim()}
                className="absolute right-2 top-2 bottom-2 aspect-square bg-primary-600 hover:bg-primary-700 text-white rounded-lg flex items-center justify-center transition-all disabled:opacity-50 disabled:hover:bg-primary-600"
              >
                <Plus size={24} />
              </button>
            </form>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1 p-2 bg-slate-50 border-b border-slate-100 text-sm font-medium text-slate-600 overflow-x-auto">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all whitespace-nowrap ${filter === 'all' ? 'bg-white text-primary-600 shadow-sm' : 'hover:bg-slate-200/50'}`}
            >
              <Layout size={16} />
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all whitespace-nowrap ${filter === 'active' ? 'bg-white text-primary-600 shadow-sm' : 'hover:bg-slate-200/50'}`}
            >
              <ListTodo size={16} />
              Active
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all whitespace-nowrap ${filter === 'completed' ? 'bg-white text-primary-600 shadow-sm' : 'hover:bg-slate-200/50'}`}
            >
              <Calendar size={16} />
              Completed
            </button>
          </div>

          {/* Task List */}
          <div className="bg-slate-50/50 min-h-[400px] p-4">
            {filteredTasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-20">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <ListTodo size={40} className="opacity-20 text-slate-900" />
                </div>
                <p className="text-lg font-medium text-slate-500">No tasks found</p>
                <p className="text-sm">
                  {filter === 'completed' ? "Get to work!" : "Add a task to get started"}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredTasks.map(task => (
                  <TodoItem
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                    onBreakdown={handleBreakdown}
                    onToggleSubtask={toggleSubtask}
                  />
                ))}
              </div>
            )}
          </div>
          
          {/* Footer Info */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-400">
             <p>Pro tip: Click the sparkles icon to break down complex tasks using AI.</p>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;