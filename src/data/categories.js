import {
  GraduationCap,
  Briefcase,
  Wallet,
  HeartPulse,
  Users,
  Sprout,
  Palette,
  Plane,
  Flag,
  Home,
  ShoppingCart,
  Car,
  Utensils,
  Clapperboard,
  ShoppingBag,
  Repeat,
  Banknote,
  Laptop,
  TrendingUp,
  Gift,
  CircleDot,
  Code2,
  Cpu,
  BookOpen,
  Wrench,
  Globe,
  Lightbulb,
  MessageSquare,
  Search,
  Compass,
  Star,
  PenLine,
  Dumbbell,
  Droplets,
  Moon,
  Coffee,
  Heart,
  CalendarDays,
  Bell,
  PartyPopper,
} from 'lucide-react';

/** Goal planning categories. */
export const GOAL_CATEGORIES = [
  { id: 'education', label: 'Education & Learning', icon: GraduationCap, color: '#5b6c9e' },
  { id: 'career', label: 'Career & Professional', icon: Briefcase, color: '#3e7e8c' },
  { id: 'finances', label: 'Finances', icon: Wallet, color: '#48775a' },
  { id: 'health', label: 'Health & Fitness', icon: HeartPulse, color: '#b35257' },
  { id: 'relationships', label: 'Relationships & Social', icon: Users, color: '#a66b5c' },
  { id: 'personal', label: 'Personal Development', icon: Sprout, color: '#5d8a6c' },
  { id: 'hobbies', label: 'Hobbies & Creativity', icon: Palette, color: '#8a6ba6' },
  { id: 'experiences', label: 'Experiences & Travel', icon: Plane, color: '#3e7e8c' },
  { id: 'general', label: 'General Life Goals', icon: Flag, color: '#7e8b8f' },
];

export const goalCategoryById = (id) =>
  GOAL_CATEGORIES.find((c) => c.id === id) || GOAL_CATEGORIES[GOAL_CATEGORIES.length - 1];

/** Task categories. */
export const TASK_CATEGORIES = [
  { id: 'personal', label: 'Personal', color: '#5d8a6c' },
  { id: 'work', label: 'Work', color: '#5b6c9e' },
  { id: 'home', label: 'Home', color: '#a66b5c' },
  { id: 'health', label: 'Health', color: '#b35257' },
  { id: 'finance', label: 'Finance', color: '#3e7e8c' },
  { id: 'learning', label: 'Learning', color: '#8a6ba6' },
  { id: 'errands', label: 'Errands', color: '#b98a3c' },
];

export const taskCategoryById = (id) =>
  TASK_CATEGORIES.find((c) => c.id === id) || TASK_CATEGORIES[0];

export const PRIORITIES = ['high', 'medium', 'low'];

/** Expense categories with chart colours. */
export const EXPENSE_CATEGORIES = [
  { id: 'rent', label: 'Rent & Utilities', icon: Home, color: '#5b6c9e' },
  { id: 'groceries', label: 'Groceries', icon: ShoppingCart, color: '#5d8a6c' },
  { id: 'transport', label: 'Transport', icon: Car, color: '#3e7e8c' },
  { id: 'dining', label: 'Dining Out', icon: Utensils, color: '#b98a3c' },
  { id: 'entertainment', label: 'Entertainment', icon: Clapperboard, color: '#8a6ba6' },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: '#a66b5c' },
  { id: 'health', label: 'Health', icon: HeartPulse, color: '#b35257' },
  { id: 'subscriptions', label: 'Subscriptions', icon: Repeat, color: '#7e8b8f' },
  { id: 'savings', label: 'Savings & Investments', icon: Wallet, color: '#48775a' },
  { id: 'other', label: 'Other', icon: CircleDot, color: '#94918b' },
];

export const expenseCategoryById = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', icon: Banknote, color: '#48775a' },
  { id: 'freelance', label: 'Freelance', icon: Laptop, color: '#3e7e8c' },
  { id: 'investments', label: 'Investments', icon: TrendingUp, color: '#5d8a6c' },
  { id: 'gifts', label: 'Gifts', icon: Gift, color: '#a66b5c' },
  { id: 'other', label: 'Other', icon: CircleDot, color: '#94918b' },
];

export const incomeCategoryById = (id) =>
  INCOME_CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1];

/** Resource / bookmark categories. */
export const RESOURCE_CATEGORIES = [
  { id: 'programming', label: 'Programming & Development', icon: Code2, color: '#3e7e8c' },
  { id: 'ml', label: 'Machine Learning & AI', icon: Cpu, color: '#8a6ba6' },
  { id: 'education', label: 'Education & Courses', icon: BookOpen, color: '#5b6c9e' },
  { id: 'design', label: 'Design & Creativity', icon: Palette, color: '#a66b5c' },
  { id: 'finance', label: 'Finance', icon: Wallet, color: '#48775a' },
  { id: 'tools', label: 'Useful Tools', icon: Wrench, color: '#b98a3c' },
  { id: 'general', label: 'General Resources', icon: Globe, color: '#7e8b8f' },
];

export const resourceCategoryById = (id) =>
  RESOURCE_CATEGORIES.find((c) => c.id === id) ||
  RESOURCE_CATEGORIES[RESOURCE_CATEGORIES.length - 1];

/** Note categories. */
export const NOTE_CATEGORIES = [
  { id: 'thought', label: 'Thought', icon: MessageSquare, color: '#7e8b8f' },
  { id: 'idea', label: 'Idea', icon: Lightbulb, color: '#b98a3c' },
  { id: 'research', label: 'Research', icon: Search, color: '#3e7e8c' },
  { id: 'plan', label: 'Plan', icon: Compass, color: '#5b6c9e' },
  { id: 'important', label: 'Important', icon: Star, color: '#b35257' },
  { id: 'reflection', label: 'Reflection', icon: PenLine, color: '#5d8a6c' },
];

export const noteCategoryById = (id) =>
  NOTE_CATEGORIES.find((c) => c.id === id) || NOTE_CATEGORIES[0];

/** Habit icon choices. */
export const HABIT_ICONS = [
  { id: 'book', label: 'Reading', icon: BookOpen },
  { id: 'dumbbell', label: 'Exercise', icon: Dumbbell },
  { id: 'droplets', label: 'Hydration', icon: Droplets },
  { id: 'moon', label: 'Sleep', icon: Moon },
  { id: 'pen', label: 'Journaling', icon: PenLine },
  { id: 'code', label: 'Coding', icon: Code2 },
  { id: 'palette', label: 'Creating', icon: Palette },
  { id: 'heart', label: 'Wellbeing', icon: Heart },
  { id: 'coffee', label: 'No coffee?', icon: Coffee },
  { id: 'sprout', label: 'Growth', icon: Sprout },
];

export const habitIconById = (id) => HABIT_ICONS.find((h) => h.id === id) || HABIT_ICONS[0];

/** Project statuses. */
export const PROJECT_STATUSES = [
  { id: 'planning', label: 'Planning', tone: 'slate' },
  { id: 'active', label: 'Active', tone: 'sage' },
  { id: 'on-hold', label: 'On Hold', tone: 'honey' },
  { id: 'completed', label: 'Completed', tone: 'done' },
];

export const projectStatusById = (id) =>
  PROJECT_STATUSES.find((s) => s.id === id) || PROJECT_STATUSES[1];

/** Payday wishlist categories. */
export const WISHLIST_CATEGORIES = [
  { id: 'electronics', label: 'Electronics', color: '#3e7e8c' },
  { id: 'home', label: 'Home', color: '#a66b5c' },
  { id: 'clothing', label: 'Clothing', color: '#8a6ba6' },
  { id: 'fitness', label: 'Health & Fitness', color: '#b35257' },
  { id: 'hobbies', label: 'Hobbies', color: '#b98a3c' },
  { id: 'experiences', label: 'Experiences', color: '#5d8a6c' },
  { id: 'gifts', label: 'Gifts', color: '#5b6c9e' },
  { id: 'other', label: 'Other', color: '#7e8b8f' },
];

export const wishlistCategoryById = (id) =>
  WISHLIST_CATEGORIES.find((c) => c.id === id) ||
  WISHLIST_CATEGORIES[WISHLIST_CATEGORIES.length - 1];

/** Custom calendar event types. */
export const EVENT_TYPES = [
  { id: 'event', label: 'Event', icon: CalendarDays, color: '#b98a3c' },
  { id: 'reminder', label: 'Reminder', icon: Bell, color: '#b35257' },
  { id: 'occasion', label: 'Occasion', icon: PartyPopper, color: '#a66b5c' },
];

export const eventTypeById = (id) => EVENT_TYPES.find((t) => t.id === id) || EVENT_TYPES[0];
