import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Input, Textarea, Select, Toggle, Button } from '@/components/ui';
import type { ConnectorConfig, FieldConfig } from '@/types';

interface DynamicConnectorFormProps {
  config: ConnectorConfig;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel?: () => void;
  defaultValues?: Record<string, unknown>;
  submitLabel?: string;
  loading?: boolean;
  extraTop?: React.ReactNode;
}

export const DynamicConnectorForm: React.FC<DynamicConnectorFormProps> = ({
  config,
  onSubmit,
  onCancel,
  defaultValues = {},
  submitLabel = 'Save',
  loading = false,
  extraTop,
}) => {
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues,
  });

  const renderField = (field: FieldConfig) => {
    const error = (errors[field.name]?.message as string) ?? '';

    switch (field.type) {
      case 'toggle':
        return (
          <Controller
            key={field.name}
            name={field.name}
            control={control}
            defaultValue={field.defaultValue ?? false}
            render={({ field: f }) => (
              <div className="py-1">
                <Toggle
                  checked={Boolean(f.value)}
                  onChange={f.onChange}
                  label={field.label}
                  hint={field.hint}
                />
              </div>
            )}
          />
        );

      case 'select':
        return (
          <Select
            key={field.name}
            label={field.label}
            options={field.options}
            required={field.required}
            error={error}
            hint={field.hint}
            defaultValue={String(field.defaultValue ?? '')}
            {...register(field.name, { required: field.required ? `${field.label} is required` : false })}
          >
            {!field.defaultValue && <option value="">Select {field.label}...</option>}
          </Select>
        );

      case 'textarea':
        return (
          <Textarea
            key={field.name}
            label={field.label}
            placeholder={field.placeholder}
            required={field.required}
            error={error}
            hint={field.hint}
            {...register(field.name, { required: field.required ? `${field.label} is required` : false })}
          />
        );

      case 'password':
        return (
          <Input
            key={field.name}
            label={field.label}
            type="password"
            placeholder={field.placeholder}
            required={field.required}
            error={error}
            hint={field.hint}
            {...register(field.name, { required: field.required ? `${field.label} is required` : false })}
          />
        );

      case 'number':
        return (
          <Input
            key={field.name}
            label={field.label}
            type="number"
            placeholder={field.placeholder ?? String(field.defaultValue ?? '')}
            required={field.required}
            error={error}
            hint={field.hint}
            defaultValue={String(field.defaultValue ?? '')}
            {...register(field.name, {
              required: field.required ? `${field.label} is required` : false,
              valueAsNumber: true,
            })}
          />
        );

      default:
        return (
          <Input
            key={field.name}
            label={field.label}
            type="text"
            placeholder={field.placeholder}
            required={field.required}
            error={error}
            hint={field.hint}
            {...register(field.name, { required: field.required ? `${field.label} is required` : false })}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {extraTop}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {config.fields.map(field => (
          <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
            {renderField(field)}
          </div>
        ))}
      </div>
      <div className="flex gap-3 pt-2 justify-end">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
