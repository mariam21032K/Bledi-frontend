import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {
  settingsForm!: FormGroup;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  
  loading = false;
  success = false;
  error = '';
  profilePhoto: string | null = null;
  currentUserEmail: string = '';
  activeTab: 'profile' | 'email' | 'password' | 'app' = 'profile';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadCurrentUser();
    this.loadSettings();
  }

  initializeForms(): void {
    // Profile form
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      phone: [''],
      address: [''],
    });

    // Email form
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      phone: [''],
      address: [''],
    });

    // Password form
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatchValidator });

    // App settings form
    this.settingsForm = this.fb.group({
      appName: ['Bledi', Validators.required],
      appDescription: ['Municipal Issue Tracking System', Validators.required],
      maintenanceMode: [false],
      emailNotifications: [true],
      maxUploadSize: [10, [Validators.required, Validators.min(1)]],
    });
  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUserEmail = user.email;
        this.profileForm.patchValue({
          fullName: user.email.split('@')[0],
        });
      }
    });
  }

  loadSettings(): void {
    // Placeholder for loading settings from backend
    // this.http.get('/api/settings').subscribe(...);
  }

  onPhotoSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profilePhoto = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  updateProfile(): void {
    if (this.profileForm.invalid) {
      this.error = 'Please fill all required fields correctly';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = false;

    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      this.success = true;
      setTimeout(() => this.success = false, 2500);
    }, 500);
  }

  updateEmail(): void {
    const emailForm = this.fb.group({
      newEmail: ['', [Validators.required, Validators.email]],
    });

    // Simulate email update
    this.loading = true;
    this.error = '';
    this.success = false;

    setTimeout(() => {
      this.loading = false;
      this.success = true;
      setTimeout(() => this.success = false, 2500);
    }, 500);
  }

  updatePassword(): void {
    if (this.passwordForm.invalid) {
      this.error = 'Password form is invalid';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = false;

    // Simulate password update
    setTimeout(() => {
      this.loading = false;
      this.success = true;
      this.passwordForm.reset();
      setTimeout(() => this.success = false, 2500);
    }, 500);
  }

  saveSettings(): void {
    if (this.settingsForm.invalid) {
      this.error = 'Please fill all required fields correctly';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = false;

    const settings = this.settingsForm.value;
    
    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      this.success = true;
      setTimeout(() => this.success = false, 2500);
    }, 500);
  }

  resetForm(): void {
    this.settingsForm.reset({
      appName: 'Bledi',
      appDescription: 'Municipal Issue Tracking System',
      maintenanceMode: false,
      emailNotifications: true,
      maxUploadSize: 10,
    });
    this.error = '';
    this.success = false;
  }

  setActiveTab(tab: 'profile' | 'email' | 'password' | 'app'): void {
    this.activeTab = tab;
    this.error = '';
    this.success = false;
  }
}
