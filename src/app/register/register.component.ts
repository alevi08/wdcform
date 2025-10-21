
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { RegisterService } from '../register.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css'],
    standalone: true,
    imports: [
    FormsModule, ToastModule, InputGroupModule, InputGroupAddonModule, InputTextModule,
    SelectModule, InputNumberModule, ButtonModule],

    providers: [MessageService]
})
export class RegisterComponent {
    name: string | undefined;

    lastname: string | undefined;

    email: string | undefined;

    CC: string | undefined;

    constructor(
      private registerService: RegisterService,
      private messageService: MessageService
    ){

    }
    submitForm() {
      // Validación mejorada con trim() para eliminar espacios
      if (!this.name?.trim() || !this.lastname?.trim() || !this.email?.trim() || this.CC === undefined) {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Por favor complete todos los campos correctamente'
        });
        return;
      }

      // Validación de formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.email)) {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Por favor ingrese un correo electrónico válido'
        });
        return;
      }

      this.registerService.registerUser({
        name: this.name.trim(),
        lastname: this.lastname.trim(),
        email: this.email.trim(),
        CC: this.CC
      }).subscribe({
        next: (response: any) => {
          // Verificar si la respuesta tiene un mensaje específico
          const successMessage = response?.message || 'Registro guardado correctamente';
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: successMessage
          });
          this.resetForm();
        },
        error: (error) => {
          // Manejo mejorado de errores
          let errorMessage = 'Error al guardar el registro';

          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.status === 400) {
            errorMessage = 'Datos inválidos enviados al servidor';
          } else if (error.status === 500) {
            errorMessage = 'Error interno del servidor';
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage
          });

          console.error('Detalles del error:', {
            status: error.status,
            message: error.message,
            error: error.error
          });
        }
      });
    }

    resetForm() {
      this.name = undefined;
      this.lastname = undefined;
      this.email = undefined;
      this.CC = undefined;
    }
  }
