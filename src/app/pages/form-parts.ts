import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ApprovalRequest } from '../core/api.service';

/** success / no-approver / problem messages shown around every request form */
@Component({
  selector: 'app-form-messages',
  standalone: true,
  imports: [RouterLink],
  template: `
  @if (created; as c) {
    <div class="alert alert-success" role="status">
      <strong>{{ c.reference }}</strong> sent to {{ c.manager.name }}: {{ c.title }}.
      <a routerLink="/home" class="alert-link ms-1">See my requests</a>
    </div>
  }
  @if (noManager) {
    <div class="alert alert-info" role="status">{{ who }} has no approver in this demo - switch to someone else to raise a request.</div>
  }`,
})
export class FormMessagesComponent {
  @Input() created: ApprovalRequest | null = null;
  @Input() noManager = false;
  @Input() who = '';
}

@Component({
  selector: 'app-form-problems',
  standalone: true,
  template: `
  @if (show && problems.length) {
    <div class="alert alert-danger mt-3 mb-0" role="alert">
      <ul class="mb-0 ps-3 problems">@for (p of problems; track p) { <li>{{ p }}</li> }</ul>
    </div>
  }
  @if (error) { <div class="alert alert-danger mt-3 mb-0" role="alert">{{ error }}</div> }`,
})
export class FormProblemsComponent {
  @Input() show = false;
  @Input() problems: string[] = [];
  @Input() error = '';
}
