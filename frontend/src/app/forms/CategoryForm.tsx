import React from 'react';
import { useSaveCategory } from '../lib/queries';
import type { Category, FlowType } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, FormError, Segmented, TextField, toast } from '../ui';
import { CATEGORY_COLORS, CATEGORY_ICONS, CategoryIcon } from '../ui/CategoryIcon';

export const CategoryForm: React.FC<{ category?: Category; type?: FlowType; onDone: () => void }> = ({ category, type, onDone }) => {
  const save = useSaveCategory();
  const form = useForm({
    name: category?.name || '',
    type: (category?.type || type || 'expense') as FlowType,
    icon: category?.icon || 'Tag',
    color: category?.color || CATEGORY_COLORS[0],
    isEssential: category?.isEssential || false
  });
  const { values, set, errors } = form;

  const submit = form.submit(
    (v) => ({ name: !v.name.trim() && 'Give the category a name.' }),
    async (v) => {
      await save.mutateAsync({ ...v, id: category?.id, name: v.name.trim() });
      toast.success(category ? 'Category updated' : 'Category added');
      onDone();
    }
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {!category && (
        <Segmented
          label="Type"
          value={values.type}
          onChange={set('type')}
          options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]}
          className="w-full"
        />
      )}
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <TextField label="Name" maxLength={40} value={values.name} onChange={set('name')} error={errors.name} disabled={category?.isFallback} data-autofocus />
        </div>
        {!errors.name && <div className="pb-0.5"><CategoryIcon icon={values.icon} color={values.color} /></div>}
      </div>
      <fieldset>
        <legend className="mb-2 text-[13px] font-medium text-mid">Color</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${i + 1}`}
              aria-pressed={values.color === c}
              onClick={() => set('color')(c)}
              className={`app-press h-9 w-9 rounded-full border-2 ${values.color === c ? 'border-white' : 'border-transparent'}`}
              style={{ background: c, backgroundClip: 'padding-box' }}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[13px] font-medium text-mid">Icon</legend>
        <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
          {Object.entries(CATEGORY_ICONS).map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              aria-label={name.replace(/([a-z])([A-Z])/g, '$1 $2')}
              aria-pressed={values.icon === name}
              onClick={() => set('icon')(name)}
              className={`app-press grid h-10 place-items-center rounded-[10px] border ${
                values.icon === name ? 'border-iris/60 bg-iris/[0.14] text-hi' : 'border-transparent text-low hover:bg-white/[0.06] hover:text-hi'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>
          ))}
        </div>
      </fieldset>
      {values.type === 'expense' && (
        <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] text-mid">
          <input type="checkbox" checked={values.isEssential} onChange={(e) => set('isEssential')(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#7C6FF0]" />
          This is an essential cost, such as rent or bills
        </label>
      )}
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">{category ? 'Save changes' : 'Add category'}</Button>
    </form>
  );
};
