import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TYPES } from '../app.meta';
import { ApiService, ApprovalRequest, errorText } from '../core/api.service';
import { MyRequestsComponent } from '../core/my-requests.component';
import { SessionService } from '../core/session.service';

const TILES: Record<string, { path: string; text: string }> = {
  access: { path: '/access', text: 'Get access to a system: Jira, GitHub, SAP, VPN...' },
  wfh: { path: '/wfh', text: 'Work from home for one or more days.' },
  purchase: { path: '/purchase', text: 'Buy equipment, licences, supplies or training.' },
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MyRequestsComponent, RouterLink],
  template: `
  <h1 class="mb-1">Hello {{ session.user().name.split(' ')[0] }}</h1>
  <p class="text-muted">Raise a request - it goes to {{ session.manager()?.name ?? 'nobody' }} for approval.</p>
  @if (error()) { <div class="alert alert-danger" role="alert">{{ error() }}</div> }

  <div class="row g-3 mb-4">
    @for (t of tiles(); track t.code) {
      <div class="col-md-4">
        <a class="card-link-tile" [routerLink]="t.path">
          <div class="card h-100"><div class="card-body">
            <h2 class="h5">{{ t.name }}</h2>
            <p class="text-muted small">{{ t.text }}</p>
            <div class="d-flex gap-3 small">
              <span><strong>{{ t.pending }}</strong> pending</span>
              <span><strong>{{ t.approved }}</strong> approved</span>
              <span><strong>{{ t.rejected }}</strong> rejected</span>
            </div>
          </div></div>
        </a>
      </div>
    }
  </div>

  <app-my-requests (changed)="load()" />`,
})
export class HomeComponent {
  session = inject(SessionService);
  private api = inject(ApiService);
  mine = signal<ApprovalRequest[]>([]);
  error = signal('');
  tiles = computed(() => TYPES.map(t => {
    const of = this.mine().filter(r => r.request_type === t.code);
    const n = (s: string) => of.filter(r => r.status === s).length;
    return { ...t, ...TILES[t.code], pending: n('pending'), approved: n('approved'), rejected: n('rejected') };
  }));

  constructor() {
    effect(() => { this.session.userId(); untracked(() => this.load()); }, { allowSignalWrites: true });
  }

  async load() {
    this.error.set('');
    try { this.mine.set(await this.api.list({ employee: this.session.userId() })); }
    catch (e) { this.error.set(errorText(e)); this.mine.set([]); }
  }
}
