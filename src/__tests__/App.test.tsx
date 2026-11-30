import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const textField = () => screen.getByRole('textbox', { name: 'Text' });
const backgroundField = () => screen.getByRole('textbox', { name: 'Background' });
const textPicker = () => screen.getByLabelText('Text color picker') as HTMLInputElement;
const backgroundPicker = () => screen.getByLabelText('Background color picker') as HTMLInputElement;
const ratio = () => screen.getByText(':1', { selector: 'span' }).previousElementSibling?.textContent;

function resultFor(row: string, level: 'AA' | 'AAA') {
  const table = screen.getByRole('table');
  const cells = within(within(table).getByRole('rowheader', { name: new RegExp(row) }).closest('tr')!).getAllByRole(
    'cell',
  );
  return cells[level === 'AA' ? 0 : 1].textContent;
}

describe('App', () => {
  it('shows the default pair as normalized 6-digit HEX with its ratio and results', () => {
    render(<App />);
    expect(textField()).toHaveValue('3D5A80');
    expect(backgroundField()).toHaveValue('FFFFFF');
    expect(backgroundPicker()).toHaveValue('#ffffff');
    expect(ratio()).toBe('7.06'); // white, not `#fff` misread as #000fff (1.18:1)
    expect(resultFor('Normal text', 'AA')).toMatch(/Pass/);
    expect(resultFor('Normal text', 'AAA')).toMatch(/Pass/);
    expect(resultFor('Large text', 'AAA')).toMatch(/Pass/);
    expect(resultFor('UI components', 'AAA')).toMatch(/Not applicable/);
  });

  it('updates live as a valid HEX value is typed and keeps the last valid color meanwhile', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    expect(ratio()).toBe('7.06');
    await user.type(textField(), '00');
    expect(ratio()).toBe('7.06'); // incomplete: unchanged, nothing breaks
    expect(textField()).not.toHaveAttribute('aria-invalid', 'true');
    await user.type(textField(), '0');
    expect(ratio()).toBe('7.06'); // `000` could be the start of a 6-digit value: not applied yet
    await user.type(textField(), '000');
    expect(textPicker()).toHaveValue('#000000');
    expect(ratio()).toBe('21.00');
    expect(resultFor('Normal text', 'AAA')).toMatch(/Pass/);
  });

  it('applies 3-digit shorthand on Enter and normalizes it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(backgroundField());
    await user.type(backgroundField(), 'abc');
    expect(backgroundPicker()).toHaveValue('#ffffff');
    expect(backgroundField()).toHaveAccessibleDescription('Enter to apply');
    await user.keyboard('{Enter}');
    expect(backgroundPicker()).toHaveValue('#aabbcc');
    expect(backgroundField()).toHaveValue('AABBCC');
  });

  it('applies 3-digit shorthand on blur', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    await user.type(textField(), '000');
    await user.tab();
    expect(textField()).toHaveValue('000000');
    expect(textPicker()).toHaveValue('#000000');
  });

  it('accepts a pasted value with #', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    await user.click(textField());
    await user.paste('#767676');
    expect(textField()).toHaveValue('767676');
    await user.clear(backgroundField());
    await user.type(backgroundField(), 'ffffff');
    expect(ratio()).toBe('4.54');
  });

  it('flags non-HEX characters and restores the last valid color on blur', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    await user.type(textField(), 'zz');
    expect(textField()).toHaveAttribute('aria-invalid', 'true');
    expect(textField()).toHaveAccessibleDescription('Use 0–9, A–F');
    expect(ratio()).toBe('7.06');
    await user.tab();
    expect(textField()).toHaveValue('3D5A80');
    expect(textField()).toHaveAttribute('aria-invalid', 'false');
  });

  it('ignores extra digits typed into a full field instead of dropping the last one', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(textField(), 'F', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(textField()).toHaveValue('3D5A80');
    expect(textPicker()).toHaveValue('#3d5a80');
    expect(ratio()).toBe('7.06');
  });

  it('keeps the first six digits of a long paste into an empty field', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    await user.paste('#767676ff');
    expect(textField()).toHaveValue('767676');
    expect(textPicker()).toHaveValue('#767676');
  });

  it('restores the field with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(textField());
    await user.type(textField(), '12{Escape}');
    expect(textField()).toHaveValue('3D5A80');
  });

  it('keeps the HEX field in sync with the color picker', () => {
    render(<App />);
    fireEvent.change(backgroundPicker(), { target: { value: '#112233' } });
    expect(backgroundField()).toHaveValue('112233');
  });

  it('swaps the colors with a keyboard-accessible button', async () => {
    const user = userEvent.setup();
    render(<App />);
    screen.getByRole('button', { name: 'Swap text and background colors' }).focus();
    await user.keyboard('{Enter}');
    expect(textField()).toHaveValue('FFFFFF');
    expect(backgroundField()).toHaveValue('3D5A80');
    expect(textPicker()).toHaveValue('#ffffff');
    expect(ratio()).toBe('7.06');
  });

  it('simulates color vision in the preview only', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByText(/Simulated ratio/)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Simulate' }), 'achromatopsia');
    expect(screen.getByText(/Simulated ratio \d+\.\d\d:1/)).toBeInTheDocument();
    expect(ratio()).toBe('7.06'); // the real result never changes
  });
});
