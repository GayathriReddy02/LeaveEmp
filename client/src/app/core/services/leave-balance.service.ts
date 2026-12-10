import { Injectable, inject, signal, computed } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable, tap } from 'rxjs';

import {
  LeaveBalance,
  LeaveBalancesResponse,
} from '../models/leave-balance.model';

@Injectable({
  providedIn: 'root',
})
export class LeaveBalanceService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/balances';

  private balanceState = signal<LeaveBalance[]>([]);

  balances = this.balanceState.asReadonly();

  totalAllocated = computed(() =>
    this.balances().reduce(
      (total, balance) => total + balance.allocatedDays,
      0,
    ),
  );

  totalUsed = computed(() =>
    this.balances().reduce((total, balance) => total + balance.usedDays, 0),
  );

  totalRemaining = computed(() => this.totalAllocated() - this.totalUsed());

  getBalances(): Observable<LeaveBalancesResponse> {
    return this.http.get<LeaveBalancesResponse>(this.apiUrl).pipe(
      tap((response) => {
        this.balanceState.set(response.balances);
      }),
    );
  }

  clearBalances(): void {
    this.balanceState.set([]);
  }
}
