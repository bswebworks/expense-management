import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { addDays, nextWorkingDay, overlaps, pretty, today, workingDays } from '../core/dates';
import { StatusBadgeComponent } from '../core/status-badge.component';
import { WFH_PER_MONTH, WFH_REASONS } from './catalog';
import { RequestFormBase } from './form-base';
import { FormMessagesComponent, FormProblemsComponent } from './form-parts';

interface WfhForm { from: string; to: string; reason: string; details: string; location: string; reachable: string }

@Component({
  selector: 'app-wfh',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, FormMessagesComponent, FormProblemsComponent],
  template: `
  <h1 class="mb-1">Work from home</h1>
  <p class="text-muted">Up to {{ perMonth }} WFH days a month. {{ session.manager()?.name ?? 'Your manager' }} approves the request.</p>
  <div class="row g-4">
    <div class="col-lg-8">
      <app-form-messages [created]="created()" [noManager]="!session.manager()" [who]="session.user().name" />
      @if (session.manager()) {
      <form class="card" (ngSubmit)="submit()" novalidate>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label is-required" for="from">From</label>
              <input id="from" name="from" type="date" class="form-control" [(ngModel)]="form.from" (ngModelChange)="fromChanged()">
            </div>
            <div class="col-md-4">
              <label class="form-label is-required" for="to">To</label>
              <input id="to" name="to" type="date" class="form-control" [min]="form.from" [(ngModel)]="form.to">
            </div>
            <div class="col-md-4 d-flex align-items-end">
              <p class="mb-2"><span class="stat">{{ days() }}</span> working {{ days() === 1 ? 'day' : 'days' }}</p>
            </div>
            <div class="col-md-6">
              <label class="form-label is-required" for="reason">Reason</label>
              <select id="reason" name="reason" class="form-select" [(ngModel)]="form.reason">
                <option value="">- choose -</option>
                @for (r of reasons; track r) { <option [value]="r">{{ r }}</option> }
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label" [class.is-required]="form.reason === 'Other'" for="details">Details</label>
              <input id="details" name="details" class="form-control" maxlength="300" [(ngModel)]="form.details" placeholder="e.g. Internet installation, 10-12">
            </div>
            <div class="col-md-6">
              <label class="form-label" for="loc">Working from</label>
              <input id="loc" name="location" class="form-control" [(ngModel)]="form.location" placeholder="Home, Pune">
            </div>
            <div class="col-md-6">
              <label class="form-label" for="reach">Reachable on</label>
              <input id="reach" name="reachable" class="form-control" [(ngModel)]="form.reachable">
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
      <div class="card mb-4">
        <div class="card-body">
          <h2 class="h6">This month</h2>
          <p class="mb-0"><span class="stat">{{ usedThisMonth() }}</span> / {{ perMonth }} <span class="text-muted">days approved or pending</span></p>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h2 class="h6 mb-0">Coming WFH days</h2></div>
        <ul class="list-group list-group-flush">
          @for (r of coming(); track r.reference) {
            <li class="list-group-item d-flex justify-content-between gap-2">
              <span>{{ pretty(r.data['from']) }}@if (r.data['to'] !== r.data['from']) { → {{ pretty(r.data['to']) }} }</span>
              <app-status [status]="r.status" [label]="r.status_label" />
            </li>
          } @empty { <li class="list-group-item text-muted">None planned.</li> }
        </ul>
      </div>
    </div>
  </div>`,
})
export class WfhComponent extends RequestFormBase<WfhForm> {
  readonly requestType = 'wfh';
  reasons = WFH_REASONS;
  perMonth = WFH_PER_MONTH;
  pretty = pretty;
  private active = computed(() => this.mine().filter(r => ['approved', 'pending'].includes(r.status)));
  coming = computed(() => this.active().filter(r => r.data['to'] >= today()).sort((a, b) => a.data['from'].localeCompare(b.data['from'])));
  usedThisMonth = computed(() => this.active().filter(r => r.data['from'].slice(0, 7) === today().slice(0, 7)).reduce((a, r) => a + Number(r.data['days']), 0));

  protected blank(): WfhForm {
    const d = nextWorkingDay(addDays(today(), 1));
    return { from: d, to: d, reason: '', details: '', location: '', reachable: this.session.user().phone };
  }

  days() { return workingDays(this.form.from, this.form.to); }
  fromChanged() { if (!this.form.to || this.form.to < this.form.from) this.form.to = this.form.from; }

  problems(): string[] {
    const f = this.form, out: string[] = [];
    if (!f.from || !f.to) out.push('Choose the first and last day.');
    else {
      if (f.to < f.from) out.push('"To" is before "From".');
      if (f.from < today()) out.push('WFH can\'t start in the past.');
      if (this.days() === 0) out.push('Those days are all weekend days.');
      if (this.days() > 10) out.push('More than 10 working days - please talk to your manager first.');
      const clash = this.active().find(r => overlaps(f.from, f.to, r.data['from'], r.data['to']));
      if (clash) out.push(`These dates overlap ${clash.reference}.`);
    }
    if (!f.reason) out.push('Choose a reason.');
    if (f.reason === 'Other' && f.details.trim().length < 5) out.push('Add details for "Other".');
    return out;
  }

  protected payload() {
    const f = this.form;
    return { from: f.from, to: f.to, days: this.days(), reason: f.details.trim() ? `${f.reason}: ${f.details.trim()}` : f.reason,
             location: f.location.trim(), reachable: f.reachable.trim() };
  }
}
