import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Select } from 'primeng/select';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    InputTextModule,
    ButtonModule,
    MessageModule,
    ReactiveFormsModule,
    TableModule,
    Select,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  registrationForm: FormGroup;
  users: Array<{ firstName: string; lastName: string; email: string; university: string }> = [];
  
  allowedDomains: string[] = ['edu.com', 'university.edu', 'tu-sofia.bg'];

  removeUser(email: string): void {
    const userIndex = this.users.findIndex(user => user.email === email);
    if (userIndex !== -1) {
      const removedUser = this.users[userIndex];
      this.users.splice(userIndex, 1);
      console.log('User removed:', removedUser.email);
    }
  }

  allowedDomainValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      const email = control.value.toLowerCase();
      const isValidDomain = this.allowedDomains.some(domain => 
        email.endsWith('@' + domain)
      );
      
      return isValidDomain ? null : { domain: true };
    };
  }

  universities = [
    { label: 'Harvard University', value: 'Harvard University' },
    { label: 'Stanford University', value: 'Stanford University' },
    { label: 'MIT', value: 'MIT' },
    { label: 'Oxford University', value: 'Oxford University' },
    { label: 'Cambridge University', value: 'Cambridge University' },
    { label: 'Yale University', value: 'Yale University' },
    { label: 'Princeton University', value: 'Princeton University' }
  ];

  constructor(private fb: FormBuilder) {
    this.registrationForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email, this.allowedDomainValidator()]],
      university: ['', [Validators.required]]
    });
  }

  onSubmit() {
    if (this.registrationForm.valid) {
      const emailControl = this.registrationForm.get('email');
      const email = emailControl?.value;
      
      if (this.users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
        emailControl?.setErrors({ duplicate: true });
        emailControl?.markAsTouched();
      } else {
        this.users.push(this.registrationForm.value);
        console.log('User added:', this.registrationForm.value);
        console.log('All users:', this.users);
        this.registrationForm.reset();
      }
    } else {
      this.registrationForm.markAllAsTouched();
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.registrationForm.get(fieldName);
    if (field?.touched && field?.invalid) {
      if (field.errors?.['required']) {
        return 'This field is required';
      }
      if (field.errors?.['minlength']) {
        return 'Minimum length is 2 characters';
      }
      if (field.errors?.['email']) {
        return 'Please enter a valid email';
      }
      if (field.errors?.['domain']) {
        return `Email domain not allowed. Allowed domains: ${this.allowedDomains.join(', ')}`;
      }
      if (field.errors?.['duplicate']) {
        return 'This email is already registered.';
      }
    }
    return '';
  }
}
