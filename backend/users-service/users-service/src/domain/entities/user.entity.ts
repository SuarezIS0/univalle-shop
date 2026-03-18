export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly role: 'STUDENT' | 'TEACHER' | 'ADMIN',
    public readonly passwordHash: string,
  ) {}
}

