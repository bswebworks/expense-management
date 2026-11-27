import { Directive, effect, inject, signal, untracked } from '@angular/core';
import { ApiService, ApprovalRequest, errorText } from '../core/api.service';
import { SessionService } from '../core/session.service';

/** What the three request forms share: reset on person switch, validation display, sending to the API. */
@Directive()
export abstract class RequestFormBase<F> {
  session = inject(SessionService);
  protected api = inject(ApiService);
  abstract readonly requestType: string;

  form!: F;
  mine = signal<ApprovalRequest[]>([]);          // my earlier requests of this type
  created = signal<ApprovalRequest | null>(null);
  tried = signal(false);
  busy = signal(false);
  error = signal('');

  constructor() {
    this.form = this.blank();               // before the first render
    effect(() => {
      this.session.userId();
      untracked(() => { this.form = this.blank(); this.created.set(null); this.tried.set(false); this.error.set(''); this.loadMine(); });
    }, { allowSignalWrites: true });
  }

  protected abstract blank(): F;
  abstract problems(): string[];
  protected abstract payload(): Record<string, unknown>;

  async loadMine() {
    try { this.mine.set(await this.api.list({ employee: this.session.userId(), type: this.requestType })); }
    catch (e) { this.error.set(errorText(e)); }
  }

  async submit() {
    this.tried.set(true);
    this.error.set('');
    const mgr = this.session.managerRef();
    if (this.problems().length || !mgr) return;
    this.busy.set(true);
    try {
      this.created.set(await this.api.create({ request_type: this.requestType, employee: this.session.employeeRef(), manager: mgr, data: this.payload() }));
      this.form = this.blank();
      this.tried.set(false);
      this.loadMine();
    } catch (e) {
      this.error.set(errorText(e));
    } finally {
      this.busy.set(false);
    }
  }

  reset() { this.form = this.blank(); this.tried.set(false); this.error.set(''); }
}
