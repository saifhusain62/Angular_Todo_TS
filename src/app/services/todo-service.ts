import { Injectable, signal, computed } from '@angular/core';
import { Todo, FilterType } from '../models/todo-model';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  // Signals for reactive state management
  private todosSignal = signal<Todo[]>(this.loadFromStorage());
  private filterSignal = signal<FilterType>('all');
  private searchSignal = signal<string>('');

  // Public readonly signals
  readonly todos = this.todosSignal.asReadonly();
  readonly filter = this.filterSignal.asReadonly();
  readonly search = this.searchSignal.asReadonly();

  // Computed values
  readonly filteredTodos = computed(() => {
    let todos = this.todosSignal();
    const filter = this.filterSignal();
    const search = this.searchSignal().toLowerCase();

    // Apply filter
    switch (filter) {
      case 'active':
        todos = todos.filter(t => !t.completed);
        break;
      case 'completed':
        todos = todos.filter(t => t.completed);
        break;
    }

    // Apply search
    if (search) {
      todos = todos.filter(t =>
        t.title.toLowerCase().includes(search)
      );
    }

    return todos;
  });

  readonly totalCount = computed(() => this.todosSignal().length);
  readonly activeCount = computed(() => this.todosSignal().filter(t => !t.completed).length);
  readonly completedCount = computed(() => this.todosSignal().filter(t => t.completed).length);
  readonly progressPercentage = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // CRUD Operations
  addTodo(title: string, priority: 'low' | 'medium' | 'high' = 'medium'): void {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const newTodo: Todo = {
      id: this.generateId(),
      title: trimmedTitle,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      priority
    };

    this.todosSignal.update(todos => [newTodo, ...todos]);
    this.saveToStorage();
  }

  deleteTodo(id: string): void {
    this.todosSignal.update(todos => todos.filter(t => t.id !== id));
    this.saveToStorage();
  }

  toggleTodo(id: string): void {
    this.todosSignal.update(todos =>
      todos.map(t =>
        t.id === id
          ? { ...t, completed: !t.completed, updatedAt: new Date() }
          : t
      )
    );
    this.saveToStorage();
  }

  updateTodo(id: string, title: string): void {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    this.todosSignal.update(todos =>
      todos.map(t =>
        t.id === id
          ? { ...t, title: trimmedTitle, updatedAt: new Date() }
          : t
      )
    );
    this.saveToStorage();
  }

  updatePriority(id: string, priority: 'low' | 'medium' | 'high'): void {
    this.todosSignal.update(todos =>
      todos.map(t =>
        t.id === id
          ? { ...t, priority, updatedAt: new Date() }
          : t
      )
    );
    this.saveToStorage();
  }

  toggleAll(): void {
    const allCompleted = this.activeCount() === 0;
    this.todosSignal.update(todos =>
      todos.map(t => ({ ...t, completed: !allCompleted, updatedAt: new Date() }))
    );
    this.saveToStorage();
  }

  clearCompleted(): void {
    this.todosSignal.update(todos => todos.filter(t => !t.completed));
    this.saveToStorage();
  }

  // Filter & Search
  setFilter(filter: FilterType): void {
    this.filterSignal.set(filter);
  }

  setSearch(search: string): void {
    this.searchSignal.set(search);
  }

  // Local Storage
  private saveToStorage(): void {
    try {
      localStorage.setItem('angular-todos', JSON.stringify(this.todosSignal()));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }

  private loadFromStorage(): Todo[] {
    try {
      const data = localStorage.getItem('angular-todos');
      if (data) {
        return JSON.parse(data).map((t: Todo) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          updatedAt: new Date(t.updatedAt)
        }));
      }
    } catch (e) {
      console.error('Error loading from localStorage', e);
    }
    return [];
  }
}