import { Plus } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import TaskItem from '../tasks/TaskItem';
import { getTodayTasks } from '../../utils/selectors';
import { todayISO } from '../../utils/dates';
import { useApp } from '../../context/AppContext';
import { ListTodo } from 'lucide-react';

/** Today's tasks: due today plus anything overdue (highlighted). */
export default function TodayTasksCard() {
  const { data } = useApp();
  const today = todayISO();
  const tasks = getTodayTasks(data.tasks, today);
  const overdue = tasks.filter((t) => t.dueDate < today);
  const dueToday = tasks.filter((t) => t.dueDate === today);

  return (
    <SectionCard
      title={`Today · ${tasks.length} to do`}
      to="/tasks"
      className="md:col-span-2"
    >
      {tasks.length === 0 ? (
        <EmptyState
          compact
          icon={ListTodo}
          title="Nothing due today"
          description="A clear runway. Plan tomorrow or enjoy the quiet."
          action={
            <button
              className="btn-secondary btn-sm"
              onClick={() => window.dispatchEvent(new CustomEvent('lifeplanner:quickadd'))}
            >
              <Plus size={14} />
              Quick add a task
            </button>
          }
        />
      ) : (
        <div className="-mx-1 divide-y divide-line/60 px-1 dark:divide-line-dark/60">
          {overdue.length > 0 && (
            <div className="pb-1">
              <p className="section-title py-1.5">Overdue</p>
              {overdue.map((t) => (
                <TaskItem key={t.id} task={t} compact />
              ))}
            </div>
          )}
          {overdue.length > 0 && dueToday.length > 0 && (
            <p className="section-title py-1.5">Today</p>
          )}
          {dueToday.map((t) => (
            <TaskItem key={t.id} task={t} compact />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
