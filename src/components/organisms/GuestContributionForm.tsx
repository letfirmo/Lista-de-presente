'use client';

import { useState, type FormEvent } from 'react';
import { Button, Input, Textarea } from '@/components/atoms';
import { FormField } from '@/components/molecules';

export interface GuestContributionFormValues {
  guestName: string;
  guestContact: string;
  guestMessage: string;
  isMessagePublic: boolean;
}

interface GuestContributionFormProps {
  submitLabel: string;
  isSubmitting: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
  onSubmit: (values: GuestContributionFormValues) => void | Promise<void>;
  onCancel?: () => void;
  cancelLabel?: string;
}

export function GuestContributionForm({
  submitLabel,
  isSubmitting,
  error,
  fieldErrors,
  onSubmit,
  onCancel,
  cancelLabel = 'Voltar',
}: GuestContributionFormProps) {
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [isMessagePublic, setIsMessagePublic] = useState(true);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit({
      guestName,
      guestContact,
      guestMessage,
      isMessagePublic,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormField
        htmlFor="guest-name"
        label="Seu nome"
        required
        error={fieldErrors.guestName}
      >
        <Input
          id="guest-name"
          name="guestName"
          type="text"
          required
          autoComplete="name"
          placeholder="Ex.: Mariana e Pedro"
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          hasError={Boolean(fieldErrors.guestName)}
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        htmlFor="guest-contact"
        label="WhatsApp ou e-mail (opcional)"
        helperText="Fica visível apenas para os anfitriões agradecerem."
        error={fieldErrors.guestContact}
      >
        <Input
          id="guest-contact"
          name="guestContact"
          type="text"
          placeholder="(11) 99999-9999"
          value={guestContact}
          onChange={(event) => setGuestContact(event.target.value)}
          hasError={Boolean(fieldErrors.guestContact)}
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        htmlFor="guest-message"
        label="Deixe um recado carinhoso (opcional)"
        error={fieldErrors.guestMessage}
      >
        <Textarea
          id="guest-message"
          name="guestMessage"
          maxLength={600}
          placeholder="Escreva uma mensagem especial para os anfitriões..."
          value={guestMessage}
          onChange={(event) => setGuestMessage(event.target.value)}
          hasError={Boolean(fieldErrors.guestMessage)}
          disabled={isSubmitting}
        />
      </FormField>

      <label className="flex items-start gap-2.5 text-xs text-stone-600 cursor-pointer">
        <input
          type="checkbox"
          checked={isMessagePublic}
          onChange={(event) => setIsMessagePublic(event.target.checked)}
          disabled={isSubmitting}
          className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
        />
        <span>Mostrar meu recado no mural público da lista</span>
      </label>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="sm:w-auto"
            fullWidth
          >
            {cancelLabel}
          </Button>
        ) : null}

        <Button type="submit" variant="primary" isLoading={isSubmitting} fullWidth>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
