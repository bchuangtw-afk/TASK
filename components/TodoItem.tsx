import React from 'react';
import { Check, Trash2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Task, SubTask } from '../types';
import { Spinner } from './Spinner';

interface TodoItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onBreakdown: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({ 
  task, 
  onToggle, 
  onDelete, 
  onBreakdown,
  onToggleSubtask 
}) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div className={`
      group bg-white rounded-xl shadow-sm border border-slate-100 mb-3 
      transition-all duration-200 hover:shadow-md
      ${task.completed ? 'opacity-75 bg-slate-50' : ''}
    `}>
      <div className="p-4 flex items-start gap-3">
        {/* Main Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={`
            mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200
            ${task.completed 
              ? 'bg-primary-500 border-primary-500 text-white' 
              : 'border-slate-300 hover:border-primary-400 text-transparent'
            }
          `}
          aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        >
          <Check size={14} strokeWidth={3} />
        </button>

        {/* Content */}
        <div className="flex-grow min-w-0">
          <div className="flex items-start justify-between">
            <span className={`
              text-slate-800 font-medium text-lg leading-tight transition-all duration-200 break-words
              ${task.completed ? 'line-through text-slate-400' : ''}
            `}>
              {task.text}
            </span>
            
            <div className="flex items-center gap-1 ml-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
               {/* AI Breakdown Trigger */}
               {!task.completed && !hasSubtasks && (
                <button
                  onClick={() => onBreakdown(task.id)}
                  disabled={task.isBreakingDown}
                  className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  title="Auto-breakdown with AI"
                >
                  {task.isBreakingDown ? (
                    <Spinner size="sm" />
                  ) : (
                    <Sparkles size={18} />
                  )}
                </button>
              )}

              {/* Delete Button */}
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete task"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Subtask Progress or Toggle */}
          {hasSubtasks && (
            <div className="mt-3">
               <div className="flex items-center gap-3 mb-2">
                 <div className="flex-grow h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 transition-all duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                 </div>
                 <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-xs font-medium text-slate-500 hover:text-primary-600 flex items-center gap-1"
                 >
                   {completedSubtasks}/{totalSubtasks}
                   {isExpanded ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                 </button>
               </div>

               {/* Subtasks List */}
               {isExpanded && (
                 <div className="space-y-2 pl-1 animate-in fade-in slide-in-from-top-2 duration-200">
                   {task.subtasks.map((subtask) => (
                     <div 
                        key={subtask.id} 
                        className="flex items-center gap-3 group/sub"
                      >
                       <button
                          onClick={() => onToggleSubtask(task.id, subtask.id)}
                          className={`
                            w-4 h-4 rounded border flex items-center justify-center transition-colors
                            ${subtask.completed 
                              ? 'bg-primary-400 border-primary-400 text-white' 
                              : 'border-slate-300 bg-white hover:border-primary-400'
                            }
                          `}
                        >
                           {subtask.completed && <Check size={10} strokeWidth={3} />}
                        </button>
                        <span className={`text-sm ${subtask.completed ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                          {subtask.text}
                        </span>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};