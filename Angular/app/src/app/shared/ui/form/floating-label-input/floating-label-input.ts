import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-floating-label-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './floating-label-input.html',
  styleUrl: './floating-label-input.scss'
})
export class FloatingLabelInputComponent {
  private static nextId = 0;

  @Input({ required: true }) label!: string;
  @Input({ required: true }) control!: FormControl<any>;
  @Input() type: string = 'text';
  @Input() autocomplete: string = 'off';
  readonly inputId = `floating-input-${FloatingLabelInputComponent.nextId++}`;
  inputFocus: boolean = false;
}
