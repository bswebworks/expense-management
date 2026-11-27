import { TitleCasePipe } from '@angular/common';
import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { formatField } from '../app.meta';
import { pretty, today } from '../core/dates';
import { StatusBadgeComponent } from '../core/status-badge.component';
import { LEVEL_HELP, SYSTEMS } from './catalog';
import { RequestFormBase } from './form-base';
import { FormMessagesComponent, FormProblemsComponent } from './form-parts';

interface AccessForm { system: string; access_level: string; from: string; to: string; permanent: boolean; justification: string; ticket: string }

@Component({
  selector: 'app-access',
  standalone: true,
  imports: [FormsModule, TitleCasePipe, StatusBadgeComponent, FormMessagesComponent, FormProblemsComponent],
  template: `
  <h1 class="mb-1">Access request</h1>
  <p class="text-muted">Ask for access to a company system. {{ session.manager()?.name ?? 'Your manager' }} approves it, then the system owner sets it up.</p>
  <div class="row g-4">
    <div class="col-lg-8">
      <app-form-messages [created]="created()" [noManager]="!session.manager()" [who]="session.user().name" />
      @if (session.manager()) {
      <form class="card" (ngSubmit)="submit()" novalidate>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label is-required" for="sys">System</label>
              <select id="sys" name="system" class="form-select" [(ngModel)]="form.system" (ngModelChange)="systemChanged()">
                @for (s of systems; track s.code) { <option [value]="s.code">{{ s.name }}</option> }
              </select>
              <div class="form-text">{{ system()?.about }} · owner: {{ system()?.owner }}</div>
            </div>
            <div class="col-md-6">
              <span class="form-label d-block is-required" id="lvl-label">Access level</span>
              <div role="radiogroup" aria-labelledby="lvl-label">
                @for (l of system()?.levels ?? []; track l) {
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" name="access_level" [id]="'lvl-' + l" [value]="l" [(ngModel)]="form.access_level">
                    <label class="form-check-label" [for]="'lvl-' + l">{{ l | titlecase }}</label>
                  </div>
                }
              </div>
              <div class="form-text">{{ levelHelp[form.access_level] }}</div>
            </div>
            <div class="col-md-4">
              <label class="form-label is-required" for="from">From</label>
              <input id="from" name="from" type="date" class="form-control" [(ngModel)]="form.from">
            </div>
            <div class="col-md-4">
              <label class="form-label" [class.is-required]="!form.permanent" for="to">Until</label>
              <input id="to" name="to" type="date" class="form-control" [min]="form.from" [disabled]="form.permanent" [(ngModel)]="form.to">
            </div>
            <div class="col-md-4 d-flex align-items-end">
              <div class="form-check mb-2">
                <input id="perm" name="permanent" type="checkbox" class="form-check-input" [(ngModel)]="form.permanent">
                <label class="form-check-label" for="perm">Permanent (no end date)</label>
              </div>
            </div>
            <div class="col-12">
              <label class="form-label is-required" for="just">Why do you need it?</label>
              <textarea id="just" name="justification" class="form-control" rows="3" maxlength="500" [(ngModel)]="form.justification" placeholder="e.g. Joining the payments squad from next sprint"></textarea>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="ticket">Ticket / project reference</label>
              <input id="ticket" name="ticket" class="form-control" [(ngModel)]="form.ticket" placeholder="e.g. PAY-142">
            </div>
          </div>
          <app-form-problems [show]="tried()" [problems]="problems()" [error]="error()" />
        </div>
        <div class="card-footer d-flex gap-2">
          <button type="submit" class="btn btn-primary" [disabled]="busy()">Send for approval</button>
          <button type="button" class="btn btn-outline-secondary" (click)="reset()">Clear</button>
        </div>
      </form>
      }
    </div>
    <div class="col-lg-4">
      <div class="card">
        <div class="card-header"><h2 class="h6 mb-0">My access</h2></div>
        <ul class="list-group list-group-flush">
          @for (r of current(); track r.reference) {
            <li class="list-group-item">
              <div class="d-flex justify-content-between gap-2"><strong>{{ name(r.data['system']) }}</strong><app-status [status]="r.status" [label]="r.status_label" /></div>
              <small class="text-muted">{{ r.data['access_level'] | titlecase }} · {{ r.data['permanent'] ? 'permanent' : 'until ' + pretty(r.data['to']) }}</small>
            </li>
          } @empty { <li class="list-group-item text-muted">No access granted or pending.</li> }
        </ul>
      </div>
    </div>
  </div>`,
})
export class AccessComponent extends RequestFormBase<AccessForm> {
  readonly requestType = 'access';
  systems = SYSTEMS;
  levelHelp = LEVEL_HELP;
  pretty = pretty;
  name = (code: string) => formatField('system', code);
  /** approved or pending access that hasn't ended */
  current = computed(() => this.mine().filter(r => ['approved', 'pending'].includes(r.status) && (r.data['permanent'] || r.data['to'] >= today())));

  system() { return SYSTEMS.find(s => s.code === this.form.system); }

  protected blank(): AccessForm {
    return { system: 'jira', access_level: 'read', from: today(), to: '', permanent: false, justification: '', ticket: '' };
  }

  systemChanged() {
    const levels = this.system()?.levels ?? [];
    if (!levels.includes(this.form.access_level)) this.form.access_level = levels[0];
  }

  problems(): string[] {
    const f = this.form, out: string[] = [];
    if (!f.from) out.push('Choose the start date.');
    else if (f.from < today()) out.push('The start date is in the past.');
    if (!f.permanent && !f.to) out.push('Choose an end date, or tick "Permanent".');
    if (!f.permanent && f.to && f.to < f.from) out.push('"Until" is before "From".');
    if (f.justification.trim().length < 10) out.push('Explain why you need it (at least 10 characters).');
    if (f.access_level === 'admin' && f.justification.trim().length < 30) out.push('Admin access needs a fuller reason (at least 30 characters).');
    const dup = this.mine().find(r => r.status === 'pending' && r.data['system'] === f.system);
    if (dup) out.push(`You already have a pending request for this system (${dup.reference}).`);
    return out;
  }

  protected payload() {
    const f = this.form;
    return { system: f.system, access_level: f.access_level, from: f.from, to: f.permanent ? '' : f.to, permanent: f.permanent,
             justification: f.justification.trim(), ticket: f.ticket.trim() };
  }
}
