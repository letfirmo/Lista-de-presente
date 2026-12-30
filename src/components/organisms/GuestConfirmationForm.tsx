'use client';

import { useId, useState, type FormEvent } from 'react';

import { Button, Input, Textarea } from '@/components/atoms';
import { FormField, ToastBanner } from '@/components/molecules';

export interface GuestConfirmationValues {
  guestName: string;
  guestContact?: string;
  guestMessage?: string;
  isMessagePublic: boolean;
  website?: string;
}

export interface GuestConfirmationFormProps {
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  fieldErrors: Record<string, string[]>;
  onSubmit: (values: GuestConfirmationValues) => void | Promise<void>;
  onBack?: () => void;
  backLabel?: string;
  helperBanner?: string;
}

export function GuestConfirmationForm({
  submitLabel,
  isSubmitting,
  errorMessage,
  fieldErrors,
  onSubmit,
  onBack,
  backLabel = 'Voltar',
  helperBanner,
}: GuestConfirmationFormProps) {
  const formId = useId();
  const websiteId = `${formId}-website`;
  const nameId = `${formId}-name`;
  const contactId = `${formId}-contact`;
  const messageId = `${formId}-message`;

  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [isMessagePublic, setIsMessagePublic] = useState(true);
  const [website, setWebsite] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit({
      guestName,
      guestContact: guestContact.trim() || undefined,
      guestMessage: guestMessage.trim() || undefined,
      isMessagePublic,
      website: website || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {helperBanner && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs leading-relaxed text-stone-600">
          {helperBanner}
        </div>
      )}

      {errorMessage && <ToastBanner variant="error" message={errorMessage} />}

      {/* Lightweight anti-bot honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={websiteId}>Website</label>
        <input
          id={websiteId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <FormField
        label="Seu nome"
        htmlFor={nameId}
        required
        error={fieldErrors.guestName?.[0]}
      >
        <Input
          id={nameId}
          name="guestName"
          placeholder="Ex.: Ana Paula e Pedro"
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          hasError={Boolean(fieldErrors.guestName?.[0])}
          autoComplete="name"
          required
        />
      </FormField>

      <FormField
        label="WhatsApp ou e-mail (opcional)"
        htmlFor={contactId}
        helperText="Visível apenas para os anfitriões, nunca publicado na lista."
        error={fieldErrors.guestContact?.[0]}
      >
        <Input
          id={contactId}
          name="guestContact"
          placeholder="Ex.: (11) 99999-9999"
          value={guestContact}
          onChange={(event) => setGuestContact(event.target.value)}
          hasError={Boolean(fieldErrors.guestContact?.[0])}
          autoComplete="tel"
        />
      </FormField>

      <FormField
        label="Deixe um recado (opcional)"
        htmlFor={messageId}
        error={fieldErrors.guestMessage?.[0]}
      >
        <Textarea
          id={messageId}
          name="guestMessage"
          rows={3}
          maxLength={600}
          placeholder="Escreva uma mensagem carinhosa..."
          value={guestMessage}
          onChange={(event) => setGuestMessage(event.target.value)}
          hasError={Boolean(fieldErrors.guestMessage?.[0])}
        />
      </FormField>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700">
        <input
          type="checkbox"
          checked={isMessagePublic}
          onChange={(event) => setIsMessagePublic(event.target.checked)}
          className="h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
        />
        <span>Mostrar meu recado no mural público da lista</span>
      </label>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onBack && (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSubmitting}
            className="sm:w-auto"
          >
            {backLabel}
          </Button>
        )}
        <Button
          type="submit"
          isLoading={isSubmitting}
          fullWidth={!onBack}
          size="lg"
          className={onBack ? 'sm:flex-1' : ''}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
