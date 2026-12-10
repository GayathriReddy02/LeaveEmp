import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

import { roleGuard, guestGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    canActivate: [guestGuard],

    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },

  {
    path: 'register',
    canActivate: [guestGuard],

    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
  },

  {
    path: 'admin',

    canActivate: [authGuard, roleGuard],

    data: {
      roles: ['Admin'],
    },

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      {
        path: 'dashboard',

        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },

      {
        path: 'employees',

        loadComponent: () =>
          import('./features/admin/employee-list/employee-list.component').then(
            (m) => m.EmployeeListComponent,
          ),
      },

      {
        path: 'add-employee',
        loadComponent: () =>
          import('./features/admin/user-form/user-form.component').then(
            (m) => m.UserFormComponent,
          ),
      },
      {
        path: 'employees/edit/:id',
        loadComponent: () =>
          import('./features/admin/user-form/user-form.component').then(
            (m) => m.UserFormComponent,
          ),
      },

      {
        path: 'leave-types',

        loadComponent: () =>
          import('./features/admin/leave-type/leave-type.component').then(
            (m) => m.LeaveTypeComponent,
          ),
      },

      {
        path: 'leave-approvals',

        loadComponent: () =>
          import('./features/manager/team-leaves/team-leaves.component').then(
            (m) => m.TeamLeavesComponent,
          ),
      },

      {
        path: 'audit-logs',

        loadComponent: () =>
          import('./features/admin/audit-logs/audit-logs.component').then(
            (m) => m.AuditLogsComponent,
          ),
      },

      {
        path: '**',
        redirectTo: '/not-found',
      },
    ],
  },

  {
    path: 'manager',

    canActivate: [authGuard, roleGuard],

    data: {
      roles: ['Manager'],
    },

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      {
        path: 'dashboard',

        loadComponent: () =>
          import('./features/manager/dashboard/dashboard.component').then(
            (m) => m.ManagerDashboardComponent,
          ),
      },

      {
        path: 'team-leaves',

        loadComponent: () =>
          import('./features/manager/team-leaves/team-leaves.component').then(
            (m) => m.TeamLeavesComponent,
          ),
      },

      {
        path: 'apply-leave',

        loadComponent: () =>
          import('./features/leaves/apply-leave/apply-leave.component').then(
            (m) => m.ApplyLeaveComponent,
          ),
      },

      {
        path: 'my-leaves',

        loadComponent: () =>
          import('./features/leaves/my-leaves/my-leaves.component').then(
            (m) => m.MyLeavesComponent,
          ),
      },

      {
        path: 'leave-balance',

        loadComponent: () =>
          import('./features/leaves/leave-balance/leave-balance.component').then(
            (m) => m.LeaveBalanceComponent,
          ),
      },

      {
        path: '**',
        redirectTo: '/not-found',
      },
    ],
  },

  {
    path: 'employee',

    canActivate: [authGuard, roleGuard],

    data: {
      roles: ['Employee'],
    },

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      {
        path: 'dashboard',

        loadComponent: () =>
          import('./features/employee/dashboard/dashboard.component').then(
            (m) => m.EmployeeDashboardComponent,
          ),
      },

      {
        path: 'apply-leave',

        loadComponent: () =>
          import('./features/leaves/apply-leave/apply-leave.component').then(
            (m) => m.ApplyLeaveComponent,
          ),
      },

      {
        path: 'my-leaves',

        loadComponent: () =>
          import('./features/leaves/my-leaves/my-leaves.component').then(
            (m) => m.MyLeavesComponent,
          ),
      },

      {
        path: 'leave-balance',

        loadComponent: () =>
          import('./features/leaves/leave-balance/leave-balance.component').then(
            (m) => m.LeaveBalanceComponent,
          ),
      },

      {
        path: '**',
        redirectTo: '/not-found',
      },
    ],
  },

  {
    path: 'not-found',

    loadComponent: () =>
      import('./shared/components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
  },

  {
    path: '**',
    redirectTo: '/login',
  },
];
