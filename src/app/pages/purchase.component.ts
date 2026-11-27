import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { money } from '../app.meta';
import { addDays, today } from '../core/dates';
import { StatusBadgeComponent } from '../core/status-badge.component';
import { CATEGORIES, DIRECTOR_LIMIT } from './catalog';
import { RequestFormBase } from './form-base';
import { FormMessagesComponent, FormProblemsComponent } from './form-parts';

interface PurchaseForm { item: string; category: string; quantity: number; unit_price: number | null; vendor: string; needed_by: string; link: string; justification: string }

@Component({
  selector: 'app-purchase',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, FormMessagesComponent, FormProblemsComponent],
  template: `
  <h1 class="mb-1">Purchase request</h1>
  <p class="text-muted">Equipment, licences, supplies or training. Totals above {{ money(limit) }} also need a director's sign-off.</p>
  <div class="row g-4">
    <div class="col-lg-8">
      <app-form-messages [created]="created()" [noManager]="!session.manager()" [who]="session.user().name" />
      @if (session.manager()) {
      <form class="card" (ngSubmit)="submit()" novalidate>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-8">
              <label class="form-label is-required" for="item">Item</label>
              <input id="item" name="item" class="form-control" maxlength="120" [(ngModel)]="form.item" placeholder='e.g. 27" 4K monitor'>
            </div>
            <div class="col-md-4">
              <label class="form-label is-required" for="cat">Category</label>
              <select id="cat" name="category" class="form-select" [(ngModel)]="form.category">
                @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label is-required" for="qty">Quantity</label>
              <input id="qty" name="quantity" type="number" min="1" step="1" class="form-control" [(ngModel)]="form.quantity">
            </div>
            <div class="col-md-4">
              <label class="form-label is-required" for="price">Unit price (₹)</label>
              <input id="price" name="unit_price" type="number" min="0" step="0.01" class="form-control" [(ngModel)]="form.unit_price">
            </div>
            <div class="col-md-4 d-flex align-items-end">
              <p class="mb-2">Total <span class="stat d-block">{{ money(total()) }}</span></p>
            </div>
            @if (total() > limit) {
              <div class="col-12"><div class="alert alert-warning py-2 mb-0" role="status">Above {{ money(limit) }}: after {{ session.manager()?.name }}, a director signs off too.</div></div>
            }
            <div class="col-md-6">
              <label class="form-label is-required" for="vendor">Vendor</label>
              <input id="vendor" name="vendor" class="form-control" [(ngModel)]="form.vendor" placeholder="e.g. Dell India">
            </div>
            <div class="col-md-6">
              <label class="form-label" for="need">Needed by</label>
              <input id="need" name="needed_by" type="date" class="form-control" [min]="todayStr" [(ngModel)]="form.needed_by">
            </div>
            <div class="col-12">
              <label class="form-label" for="link">Product link</label>
              <input id="link" name="link" type="url" class="form-control" [(ngModel)]="form.link" placeholder="https://">
            </div>
            <div class="col-12">
              <label class="form-label is-required" for="just">Why is it needed?</label>
              <textarea id="just" name="justification" class="form-control" rows="3" maxlength="500" [(ngModel)]="form.justification"></textarea>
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
          <h2 class="h6">Approved this year</h2>
          <p class="mb-0"><span class="stat">{{ money(spent()) }}</span></p>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h2 class="h6 mb-0">Recent purchases</h2></div>
        <ul class="list-group list-group-flush">
          @for (r of mine().slice(0, 5); track r.reference) {
            <li class="list-group-item">
              <div class="d-flex justify-content-between gap-2"><span>{{ r.data['item'] }} × {{ r.data['quantity'] }}</span><app-status [status]="r.status" [label]="r.status_label" /></div>
              <small class="text-muted">{{ money(r.data['total']) }} · {{ r.data['vendor'] }}</small>
            </li>
          } @empty { <li class="list-group-item text-muted">No purchase requests yet.</li> }
        </ul>
      </div>
    </div>
  </div>`,
})
export class PurchaseComponent extends RequestFormBase<PurchaseForm> {
  readonly requestType = 'purchase';
  categories = CATEGORIES;
  limit = DIRECTOR_LIMIT;
  money = money;
  todayStr = today();
  spent = computed(() => this.mine().filter(r => r.status === 'approved' && r.created_at.startsWith(String(new Date().getFullYear())))
    .reduce((a, r) => a + Number(r.data['total'] || 0), 0));

  protected blank(): PurchaseForm {
    return { item: '', category: CATEGORIES[0], quantity: 1, unit_price: null, vendor: '', needed_by: addDays(today(), 14), link: '', justification: '' };
  }

  total() { return Math.round((Number(this.form.quantity) || 0) * (Number(this.form.unit_price) || 0) * 100) / 100; }

  problems(): string[] {
    const f = this.form, out: string[] = [];
    if (f.item.trim().length < 2) out.push('Name the item.');
    if (!Number.isInteger(Number(f.quantity)) || Number(f.quantity) < 1) out.push('Quantity must be a whole number, 1 or more.');
    if (f.unit_price === null || Number(f.unit_price) <= 0) out.push('Enter the unit price.');
    if (!f.vendor.trim()) out.push('Enter the vendor.');
    if (f.needed_by && f.needed_by < today()) out.push('"Needed by" is in the past.');
    if (f.link && !/^https?:\/\//.test(f.link)) out.push('The product link must start with http:// or https://');
    if (f.justification.trim().length < 10) out.push('Explain why it is needed (at least 10 characters).');
    return out;
  }

  protected payload() {
    const f = this.form;
    return { item: f.item.trim(), category: f.category, quantity: Number(f.quantity), unit_price: Number(f.unit_price).toFixed(2),
             vendor: f.vendor.trim(), needed_by: f.needed_by, link: f.link.trim(), justification: f.justification.trim() };
  }
}
