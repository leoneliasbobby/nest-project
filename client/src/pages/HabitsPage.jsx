import { useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import HabitCard from '../components/HabitCard';
import { HABIT_CATEGORIES } from '../utils/dateUtils';

export default function HabitsPage({
  habits,
  busyHabitId,
  onOpenNewHabit,
  onEditHabit,
  onRequestDelete,
  onToggleArchive,
  onToggleCompletion,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [frequencyFilter, setFrequencyFilter] = useState('all');

  const filteredHabits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return habits.filter((habit) => {
      if (selectedCategory !== 'All' && habit.category !== selectedCategory) {
        return false;
      }
      if (frequencyFilter !== 'all' && habit.frequency !== frequencyFilter) {
        return false;
      }
      if (query) {
        const inName = habit.name.toLowerCase().includes(query);
        const inDesc = (habit.description || '').toLowerCase().includes(query);
        if (!inName && !inDesc) return false;
      }
      return true;
    });
  }, [frequencyFilter, habits, searchQuery, selectedCategory]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">{habits.length} active habits</p>
          <h1>My Habits</h1>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenNewHabit}
        >
          <Plus size={18} aria-hidden="true" />
          <span>Add Habit</span>
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <label htmlFor="habit-search" className="sr-only">
            Search habits
          </label>
          <input
            id="habit-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search habits by name or description..."
          />
        </div>

        <div className="filter-select-wrap">
          <SlidersHorizontal size={15} aria-hidden="true" />
          <label htmlFor="frequency-filter" className="sr-only">
            Filter by frequency
          </label>
          <select
            id="frequency-filter"
            value={frequencyFilter}
            onChange={(e) => setFrequencyFilter(e.target.value)}
          >
            <option value="all">All Frequencies</option>
            <option value="daily">Daily Only</option>
            <option value="selected">Specific Days</option>
          </select>
        </div>
      </div>

      <div className="category-chips" role="tablist" aria-label="Filter by category">
        {['All', ...HABIT_CATEGORIES].map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={selectedCategory === category}
            className={`chip ${selectedCategory === category ? 'is-active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {habits.length === 0 ? (
        <div className="empty-state">
          <h3>No active habits</h3>
          <p>
            Create a habit with a schedule, category, and optional daily target
            to start tracking.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenNewHabit}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Add First Habit</span>
          </button>
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="empty-state">
          <h3>No matching habits</h3>
          <p>Try clearing your search or switching category filters.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setFrequencyFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="habit-list">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit._id}
              habit={habit}
              busy={busyHabitId === habit._id}
              showManagementActions
              onToggleComplete={onToggleCompletion}
              onEdit={onEditHabit}
              onDelete={onRequestDelete}
              onToggleArchive={onToggleArchive}
            />
          ))}
        </div>
      )}
    </div>
  );
}
