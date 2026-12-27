import {
  QueryClient,
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData
} from '@tanstack/react-query';
import { api, ApiError } from './api';
import type {
  Account,
  Budget,
  Category,
  Dashboard,
  DemoRequest,
  DemoRequestPage,
  Goal,
  MemberPage,
  Notification,
  PeriodReport,
  SpendingPlan,
  Transaction,
  TransactionPage,
  User
} from './types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      // Only connection and server trouble is worth another try.
      retry: (count, err) => count < 2 && !(err instanceof ApiError && err.status >= 400 && err.status < 500),
      refetchOnWindowFocus: true
    }
  }
});

/* ---------------------------------------------------------------- session */

export const ME_KEY = ['me'];

/** The signed-in user, or null for a visitor. */
export const useMe = () =>
  useQuery<User | null>({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return (await api.get<{ user: User }>('/auth/me')).user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000
  });

/** Starts from an empty cache, so one person's figures never appear for the next. */
export const enterSession = (user: User | null) => {
  void queryClient.cancelQueries();
  // The screens watch the user entry itself, so it is replaced and never removed.
  queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== ME_KEY[0] });
  queryClient.getMutationCache().clear();
  queryClient.setQueryData(ME_KEY, user);
};

/** For screens behind sign-in, where a user always exists. */
export const useUser = () => useMe().data as User;

/* ------------------------------------------------------------------ reads */

export const useDashboard = () =>
  useQuery({ queryKey: ['reports', 'dashboard'], queryFn: ({ signal }) => api.get<Dashboard>('/reports/dashboard', signal) });

export const useAccounts = () =>
  useQuery({
    queryKey: ['accounts'],
    queryFn: async ({ signal }) => (await api.get<{ accounts: Account[] }>('/accounts', signal)).accounts
  });

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: async ({ signal }) => (await api.get<{ categories: Category[] }>('/categories', signal)).categories,
    staleTime: 5 * 60_000
  });

export const useBudgets = () =>
  useQuery({
    queryKey: ['budgets'],
    queryFn: async ({ signal }) => (await api.get<{ budgets: Budget[] }>('/budgets', signal)).budgets
  });

export const useGoals = () =>
  useQuery({
    queryKey: ['goals'],
    queryFn: async ({ signal }) => (await api.get<{ goals: Goal[] }>('/goals', signal)).goals
  });

export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: ({ signal }) => api.get<{ notifications: Notification[]; unread: number }>('/notifications', signal)
  });

export interface TransactionFilters {
  search?: string;
  type?: string;
  categoryId?: string;
  accountId?: string;
  from?: string;
  to?: string;
  sort?: string;
}

export const toQueryString = (values: object) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)));
  return params.toString();
};

export const useTransactions = (filters: TransactionFilters) =>
  useInfiniteQuery({
    queryKey: ['transactions', filters],
    queryFn: ({ pageParam, signal }) =>
      api.get<TransactionPage>(`/transactions?${toQueryString({ ...filters, page: pageParam })}`, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData
  });

/** A few matches for the search palette. */
export const useTransactionSearch = (search: string) =>
  useQuery({
    queryKey: ['transactions', 'palette', search],
    queryFn: ({ signal }) => api.get<TransactionPage>(`/transactions?${toQueryString({ search, limit: 6 })}`, signal),
    enabled: search.length > 1,
    placeholderData: keepPreviousData
  });

export const usePeriodReport = (period: 'month' | 'year', value: string) =>
  useQuery({
    queryKey: ['reports', period, value],
    queryFn: ({ signal }) => api.get<PeriodReport>(`/reports/summary?period=${period}&value=${value}`, signal),
    placeholderData: keepPreviousData
  });

export const useSpendingPlan = (months: number) =>
  useQuery({
    queryKey: ['reports', 'plan', months],
    queryFn: ({ signal }) => api.get<SpendingPlan>(`/reports/spending-plan?months=${months}`, signal),
    placeholderData: keepPreviousData
  });

export const useMembers = (filters: { search: string; sort: string }) =>
  useInfiniteQuery({
    queryKey: ['admin', 'members', filters],
    queryFn: ({ pageParam, signal }) => api.get<MemberPage>(`/admin/users?${toQueryString({ ...filters, page: pageParam })}`, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: 0 // opening the page always shows the newest sign-ups
  });

export const useDemoRequests = () =>
  useInfiniteQuery({
    queryKey: ['admin', 'demo-requests'],
    queryFn: ({ pageParam, signal }) => api.get<DemoRequestPage>(`/admin/demo-requests?page=${pageParam}`, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    staleTime: 0
  });

/* ----------------------------------------------------------------- writes */

type Key = 'admin' | 'accounts' | 'categories' | 'transactions' | 'budgets' | 'goals' | 'reports' | 'notifications';

/** Runs a change, then refreshes everything that depends on it. */
const useWrite = <V, R>(run: (input: V) => Promise<R>, refresh: Key[]) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => {
      refresh.forEach((key) => void client.invalidateQueries({ queryKey: [key] }));
    }
  });
};

/** Creates a record, or updates it when it already has an id. */
const save = <R>(path: string) => ({ id, submission, ...body }: { id?: string; submission?: string } & Record<string, unknown>) =>
  id ? api.put<R>(`${path}/${id}`, body) : api.post<R>(path, body, submission);

const MONEY: Key[] = ['transactions', 'accounts', 'budgets', 'reports', 'notifications'];

export const useSaveTransaction = () => useWrite(save<{ transaction: Transaction }>('/transactions'), MONEY);

/** The row disappears at once and comes back if the server refuses. */
export const useDeleteTransaction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (t: Transaction) => api.delete(`/transactions/${t.id}`),
    onMutate: async (t) => {
      await client.cancelQueries({ queryKey: ['transactions'] });
      const before = client.getQueriesData({ queryKey: ['transactions'] });
      client.setQueriesData<InfiniteData<TransactionPage> | TransactionPage>({ queryKey: ['transactions'] }, (data) => {
        if (!data || !('pages' in data)) return data;
        const present = data.pages.some((p) => p.transactions.some((x) => x.id === t.id));
        if (!present) return data;
        return {
          ...data,
          pages: data.pages.map((p) => ({
            ...p,
            total: p.total - 1,
            income: t.type === 'income' ? p.income - t.amount : p.income,
            expenses: t.type === 'expense' ? p.expenses - t.amount : p.expenses,
            transactions: p.transactions.filter((x) => x.id !== t.id)
          }))
        };
      });
      return { before };
    },
    onError: (_err, _t, context) => context?.before.forEach(([key, data]) => client.setQueryData(key, data)),
    onSettled: () => MONEY.forEach((key) => void client.invalidateQueries({ queryKey: [key] }))
  });
};

export const useSaveAccount = () =>
  useWrite(save<{ account: Account }>('/accounts'), ['accounts', 'transactions', 'reports']);
export const useDeleteAccount = () => useWrite((id: string) => api.delete(`/accounts/${id}`), MONEY);

export const useSaveCategory = () =>
  useWrite(save<{ category: Category }>('/categories'), ['categories', 'transactions', 'budgets', 'reports']);
export const useDeleteCategory = () =>
  useWrite((id: string) => api.delete<{ movedTransactions: number }>(`/categories/${id}`), ['categories', ...MONEY]);

export const useSaveBudget = () => useWrite(save<{ budget: Budget }>('/budgets'), ['budgets', 'reports', 'notifications']);
export const useDeleteBudget = () => useWrite((id: string) => api.delete(`/budgets/${id}`), ['budgets', 'reports']);

const GOALS: Key[] = ['goals', 'reports', 'notifications'];
export const useSaveGoal = () => useWrite(save<{ goal: Goal }>('/goals'), GOALS);
export const useDeleteGoal = () => useWrite((id: string) => api.delete(`/goals/${id}`), GOALS);
export const useContribute = () =>
  useWrite(
    ({ id, submission, ...body }: { id: string; submission: string; amount: number; date: string; note: string }) =>
      api.post<{ goal: Goal }>(`/goals/${id}/contributions`, body, submission),
    GOALS
  );
export const useRemoveContribution = () =>
  useWrite(
    ({ goalId, id }: { goalId: string; id: string }) => api.delete<{ goal: Goal }>(`/goals/${goalId}/contributions/${id}`),
    GOALS
  );

export const useDeleteDemoRequest = () => useWrite((r: DemoRequest) => api.delete(`/admin/demo-requests/${r.id}`), ['admin']);

export const useReadNotification = () =>
  useWrite((id: string | 'all') => api.put(id === 'all' ? '/notifications/read-all' : `/notifications/${id}/read`), [
    'notifications'
  ]);
