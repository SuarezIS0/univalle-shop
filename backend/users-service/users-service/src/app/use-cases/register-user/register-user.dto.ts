export class RegisterUserDto {
  email!: string;
  name!: string;
  password!: string;
  role!: 'STUDENT' | 'TEACHER' | 'ADMIN';
}

