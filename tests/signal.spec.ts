import { test, expect } from '@playwright/test';
test('SIG-01 · erro, vitória e nova partida', async ({ page }) => {
  await page.goto('/');
  const pad = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(pad('2')).toBeVisible();
  await expect(page).toHaveScreenshot('inicio.png');
  await pad('2').tap();
  await expect(page.getByText('1 de 3')).toBeVisible();
  await pad('3').tap();
  await expect(page.getByText('0 de 3')).toBeVisible();
  for (const key of ['2', '1', '3']) await pad(key).tap();
  await expect(
    page.getByRole('heading', { name: 'Sinal enviado' }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot('fim.png');
  await pad('Repetir').focus();
  await page.keyboard.press('Enter');
  await expect(pad('1')).toBeVisible();
});
