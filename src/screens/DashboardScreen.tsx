import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { CompletedIcon, InProgressIcon, TodoIcon } from '../components/icons/StatusIcons';
import { taskService } from '../services/taskService';
import { Task } from '../types/task';
import { useLoading } from '../context/LoadingContext';
import { FilterType } from '../types/filter';
import { getDateRange } from '../utils/dateUtils';
import FilterBar from '../components/FilterBar';

const MOTIVATIONAL_QUOTES = [
  "Believe you can and you're halfway there.",
  "Your only limit is your mind.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "The only way to do great work is to love what you do.",
  "Don't count the days, make the days count.",
  "Productivity is being able to do things that you were never able to do before.",
  "Focus on being productive instead of busy.",
  "Small progress is still progress.",
  "Dreams don't work unless you do.",
  "The secret of getting ahead is getting started."
];


const DashboardScreen = () => {
  const [filter, setFilter] = useState<FilterType>('today');
  const { user, profile } = useAuth();
  const { setIsLoading } = useLoading();
  const [tasks, setTasks] = useState<Task[]>([]);
  const userName = profile?.firstName || "User";

  useEffect(() => {
    if (!user) return;

    setIsLoading(true);
    const unsubscribe = taskService.getTasks(user.uid).onSnapshot(
      (querySnapshot) => {
        const tasksData: Task[] = [];
        querySnapshot.forEach((doc) => {
          tasksData.push({ id: doc.id, ...doc.data() } as Task);
        });

        tasksData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTasks(tasksData);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching dashboard tasks:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const getDailyQuote = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const day = Math.floor(diff / oneDay);
    return MOTIVATIONAL_QUOTES[day % MOTIVATIONAL_QUOTES.length];
  };

  const filteredStats = useMemo(() => {
    const { startDate, endDate } = getDateRange(filter);

    const filtered = tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      return taskDate >= startDate && taskDate < endDate;
    });

    return {
      todo: filtered.filter(t => t.status === 'todo').length,
      inProgress: filtered.filter(t => t.status === 'in_progress').length,
      completed: filtered.filter(t => t.status === 'completed').length,
    };
  }, [filter, tasks]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.greetingHeader}>
          <Text style={styles.greeting}>Hello {userName}</Text>
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{getDailyQuote()}"</Text>
          </View>
        </View>

        <View style={styles.summaryHeader}>
          <Text style={styles.sectionTitle}>Task Summary</Text>
        </View>

        <FilterBar activeFilter={filter} onFilterChange={setFilter} />

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
            <View style={styles.statIconContainer}>
              <CompletedIcon />
            </View>
            <Text style={[styles.statValue, { color: '#16A34A' }]}>{filteredStats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
            <View style={styles.statIconContainer}>
              <InProgressIcon />
            </View>
            <Text style={[styles.statValue, { color: '#2563EB' }]}>{filteredStats.inProgress}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FFF7ED' }]}>
            <View style={styles.statIconContainer}>
              <TodoIcon />
            </View>
            <Text style={[styles.statValue, { color: '#EA580C' }]}>{filteredStats.todo}</Text>
            <Text style={styles.statLabel}>To-Do</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 24,
  },
  greetingHeader: {
    marginBottom: 32,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  quoteCard: {
    backgroundColor: colors.surface,
    padding: 24,
    borderRadius: 20,
    borderLeftWidth: 6,
    borderLeftColor: colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quoteText: {
    fontSize: 18,
    fontStyle: 'italic',
    color: colors.textSecondary,
    lineHeight: 28,
    fontWeight: '500',
  },
  summaryHeader: {
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statCard: {
    width: '48%',
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  statIconContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default DashboardScreen;