export interface Admin {
  id: string;
  email: string;
  created_at: string;
}

export type AdminInsert = Omit<Admin, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type AdminUpdate = Partial<Admin>;
