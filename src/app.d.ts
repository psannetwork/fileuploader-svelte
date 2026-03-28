import '$lib/types';

declare global {
  namespace App {
    interface Locals {
      user: {
        id: number;
        username: string;
        role: 'admin' | 'user';
      } | null;
    }
  }
}

export {};
