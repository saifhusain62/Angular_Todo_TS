import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from '../../services/todo-service'

@Component({
  selector: 'app-todo-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-input.component.html'
})
export class TodoInputComponent {
  private todoService = inject(TodoService);

  newTodoTitle = '';
  selectedPriority: 'low' | 'medium' | 'high' = 'medium';
  searchQuery = '';
  showPriorityDropdown = false;

  priorities = [
    { value: 'low' as const, label: 'Low', color: 'bg-green-400', emoji: '🟢' },
    { value: 'medium' as const, label: 'Medium', color: 'bg-yellow-400', emoji: '🟡' },
    { value: 'high' as const, label: 'High', color: 'bg-red-400', emoji: '🔴' }
  ];

  addTodo(): void {
    if (this.newTodoTitle.trim()) {
      this.todoService.addTodo(this.newTodoTitle, this.selectedPriority);
      this.newTodoTitle = '';
      this.selectedPriority = 'medium';
    }
  }

  onSearch(): void {
    this.todoService.setSearch(this.searchQuery);
  }

  setPriority(priority: 'low' | 'medium' | 'high'): void {
    this.selectedPriority = priority;
    this.showPriorityDropdown = false;
  }

  getPriorityEmoji(): string {
    return this.priorities.find(p => p.value === this.selectedPriority)?.emoji || '🟡';
  }
}