/** Categories every new user starts with. Colors follow the chart palette. */
const DEFAULT_CATEGORIES = [
  { categoryName: 'Food', categoryType: 'Expense', icon: 'Utensils', color: '#7C6FF0', isEssential: true },
  { categoryName: 'Shopping', categoryType: 'Expense', icon: 'ShoppingBag', color: '#D9822B' },
  { categoryName: 'Bills', categoryType: 'Expense', icon: 'Receipt', color: '#3B8FE0', isEssential: true },
  { categoryName: 'Rent', categoryType: 'Expense', icon: 'Home', color: '#D6539A', isEssential: true },
  { categoryName: 'Transport', categoryType: 'Expense', icon: 'Car', color: '#0FA47A', isEssential: true },
  { categoryName: 'Entertainment', categoryType: 'Expense', icon: 'Film', color: '#C4553F' },
  { categoryName: 'Healthcare', categoryType: 'Expense', icon: 'HeartPulse', color: '#2BA3A8', isEssential: true },
  { categoryName: 'Education', categoryType: 'Expense', icon: 'GraduationCap', color: '#8E9A2F' },
  { categoryName: 'Other', categoryType: 'Expense', icon: 'Tag', color: '#7E8696', isFallback: true },
  { categoryName: 'Salary', categoryType: 'Income', icon: 'Briefcase', color: '#0FA47A' },
  { categoryName: 'Freelance', categoryType: 'Income', icon: 'Laptop', color: '#7C6FF0' },
  { categoryName: 'Investment', categoryType: 'Income', icon: 'TrendingUp', color: '#3B8FE0' },
  { categoryName: 'Other', categoryType: 'Income', icon: 'Coins', color: '#7E8696', isFallback: true },
];

module.exports = DEFAULT_CATEGORIES;
