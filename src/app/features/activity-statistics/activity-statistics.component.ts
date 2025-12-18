import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-activity-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity-statistics.component.html'
})
export class ActivityStatisticsComponent implements OnInit {
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadStatistics();
  }

  private loadStatistics(): void {
    this.isLoading.set(true);
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }
}