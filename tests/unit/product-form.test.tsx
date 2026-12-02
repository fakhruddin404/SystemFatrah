import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('@/app/admin/(protected)/products/actions', () => ({
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
}));
vi.mock('@/app/admin/(protected)/media/actions', () => ({
  getUploadSignature: vi.fn(),
  discardUpload: vi.fn(),
}));
// useFormState / useFormStatus ship with the Next.js React build, not with plain react-dom.
vi.mock('react-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-dom')>()),
  useFormState: (_action: unknown, initial: unknown) => [initial, vi.fn()],
  useFormStatus: () => ({ pending: false }),
}));

import OptionsEditor from '@/components/admin/OptionsEditor';
import ProductForm, { DeleteProductForm } from '@/components/admin/ProductForm';

afterEach(cleanup);

function optionsField(container: HTMLElement) {
  const input = container.querySelector('input[name="options"]') as HTMLInputElement;
  return JSON.parse(input.value) as { id: string | null; label: string; priceOverrideMyr: number | null; sortOrder: number }[];
}

describe('OptionsEditor', () => {
  it('is titled Options and explains that any tag works, such as sizes or materials', () => {
    render(<OptionsEditor initial={[]} />);
    expect(screen.getByRole('group', { name: 'Options' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Sizes' })).toBeNull();
    expect(screen.getByText(/S, M, L or Kain Batik, Kain Pelikat/)).toBeTruthy();
  });

  it('submits an empty list when there is nothing to choose', () => {
    const { container } = render(<OptionsEditor initial={[]} />);
    expect(optionsField(container)).toEqual([]);
  });

  it('serialises existing and new options in order, with optional prices', () => {
    const { container } = render(
      <OptionsEditor initial={[{ id: '00000000-0000-4000-8000-000000000001', label: 'Kain Batik', price: '' }]} />
    );
    fireEvent.click(screen.getByRole('button', { name: '+ Add option' }));

    const labels = screen.getAllByLabelText('Option label');
    const prices = screen.getAllByLabelText('Option price override (RM)');
    expect(labels).toHaveLength(2);
    fireEvent.change(labels[1], { target: { value: 'Kain Pelikat' } });
    fireEvent.change(prices[1], { target: { value: '520' } });

    expect(optionsField(container)).toEqual([
      { id: '00000000-0000-4000-8000-000000000001', label: 'Kain Batik', priceOverrideMyr: null, sortOrder: 0 },
      { id: null, label: 'Kain Pelikat', priceOverrideMyr: 520, sortOrder: 1 },
    ]);
  });

  it('removes a row', () => {
    const { container } = render(
      <OptionsEditor
        initial={[
          { id: null, label: 'S', price: '' },
          { id: null, label: 'M', price: '' },
        ]}
      />
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
    expect(optionsField(container).map((o) => o.label)).toEqual(['M']);
  });
});

describe('ProductForm', () => {
  it('has a description for each language, Bahasa Melayu first, and neither is mandatory on its own', () => {
    render(<ProductForm />);
    const ms = screen.getByLabelText('Description (Bahasa Melayu)') as HTMLTextAreaElement;
    const en = screen.getByLabelText('Description (English)') as HTMLTextAreaElement;
    expect(ms.required).toBe(false);
    expect(en.required).toBe(false);
    // Document order: Bahasa Melayu comes before English.
    expect(ms.compareDocumentPosition(en) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText(/at least one description/i)).toBeTruthy();
  });

  it('fills both descriptions and the options when editing', () => {
    const { container } = render(
      <ProductForm
        product={{
          id: 'senja-tote',
          name: 'Senja Tote',
          descriptionEn: '',
          descriptionMs: 'Hanya Melayu',
          priceMyr: 480,
          images: [{ url: 'https://res.cloudinary.com/demo/image/upload/a.jpg', publicId: null }],
          bg: '#8B3A3A',
          gridClass: 'col-span-1 lg:col-span-2',
          aspectClass: 'aspect-[4/5]',
          sortOrder: 0,
          isPublished: true,
          detailsText: '',
          options: [{ id: null, label: 'Kain Batik', price: '' }],
        }}
      />
    );
    expect((screen.getByLabelText('Description (Bahasa Melayu)') as HTMLTextAreaElement).value).toBe('Hanya Melayu');
    expect((screen.getByLabelText('Description (English)') as HTMLTextAreaElement).value).toBe('');
    expect(optionsField(container).map((o) => o.label)).toEqual(['Kain Batik']);
  });

  it('talks about options, not sizes, when deleting', () => {
    render(<DeleteProductForm id="senja-tote" name="Senja Tote" />);
    expect(screen.getByText(/also removes its options/)).toBeTruthy();
  });
});
