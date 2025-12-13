export class User {
  id: number;
  email: string;
  passwordHash: string; // bcrypt hash
  name: string;
}

