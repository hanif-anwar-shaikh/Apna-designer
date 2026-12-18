import { NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowUpRight, LucideMapPin, LucideMaximize2 } from '@lucide/angular';

import { PortfolioProject } from '../../../core/config/portfolio.data';

@Component({
  selector: 'app-project-card',
  imports: [NgOptimizedImage, RouterLink, LucideArrowUpRight, LucideMapPin, LucideMaximize2],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCardComponent {
  readonly project = input.required<PortfolioProject>();
  readonly showQuickView = input(false);
  readonly quickView = output<PortfolioProject>();

  protected onQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickView.emit(this.project());
  }
}
