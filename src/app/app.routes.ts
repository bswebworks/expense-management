import { Routes } from '@angular/router';
import { ApprovalsComponent } from './core/approvals.component';
import { AccessComponent } from './pages/access.component';
import { HomeComponent } from './pages/home.component';
import { PurchaseComponent } from './pages/purchase.component';
import { WfhComponent } from './pages/wfh.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: HomeComponent, title: 'My requests · EEM' },
  { path: 'access', component: AccessComponent, title: 'Access request · EEM' },
  { path: 'wfh', component: WfhComponent, title: 'Work from home · EEM' },
  { path: 'purchase', component: PurchaseComponent, title: 'Purchase · EEM' },
  { path: 'approvals', component: ApprovalsComponent, title: 'Approvals · EEM' },
  { path: '**', redirectTo: 'home' },
];
